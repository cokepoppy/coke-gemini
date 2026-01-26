import React, { useEffect, useMemo, useState } from 'react';
import type { PointsBalance, PointsPackage, PointsTransaction } from '../../../shared/types';
import {
  createPointsPurchase,
  fetchPointsBalance,
  fetchPointsTransactions,
} from '../services/api';
import { PointsPurchase } from './PointsPurchase';
import { PointsHistory } from './PointsHistory';

const packages: PointsPackage[] = [
  { id: 'starter', name: '入门包', points: 100, priceCents: 990, currency: 'CNY' },
  { id: 'plus', name: '进阶包', points: 300, priceCents: 2490, currency: 'CNY' },
  { id: 'pro', name: '专业包', points: 800, priceCents: 5990, currency: 'CNY' },
];

export const PointsView: React.FC = () => {
  const [balance, setBalance] = useState<PointsBalance | null>(null);
  const [transactions, setTransactions] = useState<PointsTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [balanceData, transactionData] = await Promise.all([
        fetchPointsBalance(),
        fetchPointsTransactions(10),
      ]);
      setBalance(balanceData);
      setTransactions(transactionData);
    } catch (err) {
      const message = err instanceof Error ? err.message : '加载失败';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePurchase = async (packageId: string) => {
    setIsPurchasing(true);
    setError(null);
    try {
      const purchase = await createPointsPurchase(packageId);
      if (!purchase.checkoutUrl) {
        throw new Error('无法获取支付链接，请稍后重试。');
      }
      window.location.href = purchase.checkoutUrl;
    } catch (err) {
      const message = err instanceof Error ? err.message : '购买失败';
      setError(message);
    } finally {
      setIsPurchasing(false);
    }
  };

  const summary = useMemo(() => {
    if (!balance) return '—';
    return balance.balance;
  }, [balance]);

  return (
    <div className="h-full w-full overflow-y-auto bg-[#f0f4f9] px-6 py-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="rounded-3xl bg-white px-6 py-5 shadow-sm">
          <div className="text-sm text-[#5f6368]">当前点数</div>
          <div className="mt-2 text-3xl font-semibold text-[#1f1f1f]">{summary}</div>
          <div className="mt-1 text-xs text-[#5f6368]">生成 PPT 将自动扣除点数</div>
        </div>

        {error && (
          <div className="rounded-2xl border border-[#fce8e6] bg-[#fce8e6] px-4 py-3 text-sm text-[#d93025]">
            {error}
          </div>
        )}

        <section className="rounded-3xl bg-[#f7f9fc] px-6 py-5">
          <div className="text-sm font-medium text-[#1f1f1f]">购买点数</div>
          <div className="mt-4">
            <PointsPurchase packages={packages} onPurchase={handlePurchase} isLoading={isPurchasing} />
          </div>
        </section>

        <section className="rounded-3xl bg-[#f7f9fc] px-6 py-5">
          <div className="mb-4 text-sm font-medium text-[#1f1f1f]">点数记录</div>
          {isLoading ? (
            <div className="rounded-2xl border border-dashed border-[#d7dbe0] bg-white p-6 text-center text-sm text-[#5f6368]">
              正在加载点数记录...
            </div>
          ) : (
            <PointsHistory transactions={transactions} />
          )}
        </section>
      </div>
    </div>
  );
};
