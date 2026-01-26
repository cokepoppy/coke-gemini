import React from 'react';
import type { PointsTransaction } from '../../../shared/types';

interface PointsHistoryProps {
  transactions: PointsTransaction[];
}

const formatDelta = (delta: number) =>
  delta > 0 ? `+${delta}` : `${delta}`;

export const PointsHistory: React.FC<PointsHistoryProps> = ({ transactions }) => {
  if (transactions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#d7dbe0] bg-white p-6 text-center text-sm text-[#5f6368]">
        暂无点数记录
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#e0e3e7] bg-white shadow-sm">
      <div className="border-b border-[#eef0f2] px-4 py-3 text-sm font-medium text-[#1f1f1f]">
        最近记录
      </div>
      <div className="divide-y divide-[#eef0f2]">
        {transactions.map((tx) => (
          <div key={tx.id} className="flex items-center justify-between px-4 py-3 text-sm">
            <div>
              <div className="text-[#1f1f1f]">{tx.reason}</div>
              <div className="text-xs text-[#5f6368]">
                {new Date(tx.createdAt).toLocaleString()}
              </div>
            </div>
            <div
              className={`font-medium ${
                tx.delta > 0 ? 'text-[#1e8e3e]' : 'text-[#d93025]'
              }`}
            >
              {formatDelta(tx.delta)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
