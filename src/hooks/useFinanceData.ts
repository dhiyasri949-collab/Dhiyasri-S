import { useCallback, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  buildLocalDemoRecords,
  buildSampleTransactions,
  sanitizeTransactionInput,
} from '../lib/sampleData';
import {
  CurrencyCode,
  MAX_AMOUNT,
  MAX_DISPLAY_NAME_LENGTH,
  MAX_EMAIL_LENGTH,
  TransactionInput,
  TransactionRecord,
  UserProfileSettings,
} from '../types/finance';

const DEFAULT_PROFILE: Omit<UserProfileSettings, 'uid' | 'displayName' | 'email'> = {
  currency: 'INR',
  monthlyBudget: 25000,
  budgetAlertThreshold: 80,
};

function sortTransactionsDesc(list: TransactionRecord[]): TransactionRecord[] {
  return [...list].sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.id.localeCompare(a.id);
  });
}

export function useFinanceData() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfileSettings>({
    uid: 'demo_user',
    displayName: 'Aarav Sharma',
    email: '',
    ...DEFAULT_PROFILE,
  });

  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setIsDemoMode(false);
        setAuthError(null);
      }
    });
    return unsubscribe;
  }, []);

  // Load or bootstrap user profile in Firestore once signed in
  useEffect(() => {
    if (!authReady || !user) return;

    const userRef = doc(db, 'users', user.uid);
    let active = true;

    async function syncProfile() {
      try {
        const snap = await getDoc(userRef);
        if (!active) return;

        if (!snap.exists()) {
          const initialName = (
            user!.displayName ||
            user!.email?.split('@')[0] ||
            'Personal Account'
          )
            .trim()
            .slice(0, MAX_DISPLAY_NAME_LENGTH);
          const initialEmail = (user!.email || '').trim().slice(0, MAX_EMAIL_LENGTH);

          const newProfileDoc = {
            uid: user!.uid,
            displayName: initialName || 'Personal Account',
            email: initialEmail,
            currency: 'INR' as CurrencyCode,
            monthlyBudget: DEFAULT_PROFILE.monthlyBudget,
            budgetAlertThreshold: DEFAULT_PROFILE.budgetAlertThreshold,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };

          await setDoc(userRef, newProfileDoc);
          if (active) {
            setProfile({
              uid: user!.uid,
              displayName: newProfileDoc.displayName,
              email: newProfileDoc.email,
              currency: newProfileDoc.currency,
              monthlyBudget: newProfileDoc.monthlyBudget,
              budgetAlertThreshold: newProfileDoc.budgetAlertThreshold,
            });
          }
        } else {
          const data = snap.data();
          if (active) {
            setProfile({
              uid: user!.uid,
              displayName: String(data.displayName || 'Personal Account'),
              email: String(data.email || user!.email || ''),
              currency: (data.currency as CurrencyCode) || 'INR',
              monthlyBudget: Number(data.monthlyBudget ?? DEFAULT_PROFILE.monthlyBudget),
              budgetAlertThreshold: Number(
                data.budgetAlertThreshold ?? DEFAULT_PROFILE.budgetAlertThreshold
              ),
            });
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${user!.uid}`);
      }
    }

    syncProfile();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Live subscription to user's transactions
  useEffect(() => {
    if (!authReady || !user) {
      if (!isDemoMode) {
        setTransactions([]);
      }
      return;
    }

    setLoadingData(true);
    const txPath = 'transactions';
    const txQuery = query(
      collection(db, txPath),
      where('userId', '==', user.uid),
      limit(250)
    );

    const unsubscribe = onSnapshot(
      txQuery,
      (snapshot) => {
        const items: TransactionRecord[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            userId: String(d.userId || user.uid),
            type: d.type === 'income' ? 'income' : 'expense',
            amount: Number(d.amount || 0),
            date: String(d.date || ''),
            category: String(d.category || 'Other'),
            paymentMethod: String(d.paymentMethod || 'UPI'),
            source: String(d.source || ''),
            description: String(d.description || ''),
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
          };
        });
        setTransactions(sortTransactionsDesc(items));
        setLoadingData(false);
      },
      (error) => {
        setLoadingData(false);
        handleFirestoreError(error, OperationType.LIST, txPath);
      }
    );

    return unsubscribe;
  }, [authReady, user, isDemoMode]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in right now.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setIsDemoMode(false);
    setTransactions([]);
    await signOut(auth);
  }, []);

  const enterDemoMode = useCallback(() => {
    setIsDemoMode(true);
    setProfile({
      uid: 'demo_user',
      displayName: 'Demo Account',
      email: 'demo@example.com',
      ...DEFAULT_PROFILE,
    });
    setTransactions(sortTransactionsDesc(buildLocalDemoRecords()));
  }, []);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
    setTransactions([]);
  }, []);

  const addTransaction = useCallback(
    async (rawInput: TransactionInput) => {
      const clean = sanitizeTransactionInput(rawInput);

      if (isDemoMode || !user) {
        const newRecord: TransactionRecord = {
          ...clean,
          id: `demo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          userId: 'demo_user',
        };
        setTransactions((prev) => sortTransactionsDesc([newRecord, ...prev]));
        return;
      }

      const newDocRef = doc(collection(db, 'transactions'));
      const path = `transactions/${newDocRef.id}`;
      try {
        await setDoc(newDocRef, {
          userId: user.uid,
          type: clean.type,
          amount: clean.amount,
          date: clean.date,
          category: clean.category,
          paymentMethod: clean.paymentMethod,
          source: clean.source,
          description: clean.description,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [isDemoMode, user]
  );

  const updateTransaction = useCallback(
    async (id: string, rawInput: TransactionInput) => {
      const clean = sanitizeTransactionInput(rawInput);

      if (isDemoMode || !user) {
        setTransactions((prev) =>
          sortTransactionsDesc(
            prev.map((item) => (item.id === id ? { ...item, ...clean } : item))
          )
        );
        return;
      }

      const path = `transactions/${id}`;
      try {
        await updateDoc(doc(db, 'transactions', id), {
          type: clean.type,
          amount: clean.amount,
          date: clean.date,
          category: clean.category,
          paymentMethod: clean.paymentMethod,
          source: clean.source,
          description: clean.description,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isDemoMode, user]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (isDemoMode || !user) {
        setTransactions((prev) => prev.filter((item) => item.id !== id));
        return;
      }

      const path = `transactions/${id}`;
      try {
        await deleteDoc(doc(db, 'transactions', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isDemoMode, user]
  );

  const updateProfileSettings = useCallback(
    async (updates: Partial<Pick<UserProfileSettings, 'displayName' | 'currency' | 'monthlyBudget' | 'budgetAlertThreshold'>>) => {
      const nextDisplayName = (updates.displayName ?? profile.displayName)
        .trim()
        .slice(0, MAX_DISPLAY_NAME_LENGTH) || 'Personal Account';
      const nextCurrency: CurrencyCode =
        updates.currency && ['INR', 'USD', 'EUR', 'GBP'].includes(updates.currency)
          ? updates.currency
          : profile.currency;
      const rawBudget = Number(updates.monthlyBudget ?? profile.monthlyBudget);
      const nextBudget = Math.min(
        MAX_AMOUNT,
        Math.max(0, Number.isFinite(rawBudget) ? Number(rawBudget.toFixed(2)) : 0)
      );
      const rawThreshold = Number(updates.budgetAlertThreshold ?? profile.budgetAlertThreshold);
      const nextThreshold = Math.min(100, Math.max(50, Math.round(rawThreshold || 80)));

      setProfile((prev) => ({
        ...prev,
        displayName: nextDisplayName,
        currency: nextCurrency,
        monthlyBudget: nextBudget,
        budgetAlertThreshold: nextThreshold,
      }));

      if (isDemoMode || !user) return;

      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: nextDisplayName,
          currency: nextCurrency,
          monthlyBudget: nextBudget,
          budgetAlertThreshold: nextThreshold,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isDemoMode, profile, user]
  );

  const loadSampleTransactionsBatch = useCallback(async () => {
    const samples = buildSampleTransactions();

    if (isDemoMode || !user) {
      setTransactions(sortTransactionsDesc(buildLocalDemoRecords()));
      return;
    }

    try {
      const batch = writeBatch(db);
      for (const sample of samples) {
        const clean = sanitizeTransactionInput(sample);
        const docRef = doc(collection(db, 'transactions'));
        batch.set(docRef, {
          userId: user.uid,
          type: clean.type,
          amount: clean.amount,
          date: clean.date,
          category: clean.category,
          paymentMethod: clean.paymentMethod,
          source: clean.source,
          description: clean.description,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'transactions');
    }
  }, [isDemoMode, user]);

  const clearAllTransactionsBatch = useCallback(async () => {
    if (isDemoMode || !user) {
      setTransactions([]);
      return;
    }

    try {
      const batch = writeBatch(db);
      for (const tx of transactions) {
        batch.delete(doc(db, 'transactions', tx.id));
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'transactions');
    }
  }, [isDemoMode, transactions, user]);

  return {
    authReady,
    user,
    isDemoMode,
    loadingData,
    authError,
    profile,
    transactions,
    signInWithGoogle,
    signOutUser,
    enterDemoMode,
    exitDemoMode,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateProfileSettings,
    loadSampleTransactionsBatch,
    clearAllTransactionsBatch,
  };
}
