import React from 'react';
import type { PointsPackage } from '../../../shared/types';

interface PointsPurchaseProps {
  packages: PointsPackage[];
  onPurchase: (packageId: string) => void;
  isLoading: boolean;
}

export const PointsPurchase: React.FC<PointsPurchaseProps> = ({
  packages,
  onPurchase,
  isLoading,
}) => {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {packages.map((pkg) => (
        <div
          key={pkg.id}
          className="rounded-2xl border border-[#e0e3e7] bg-white p-4 shadow-sm"
        >
          <div className="text-sm font-medium text-[#1f1f1f]">{pkg.name}</div>
          <div className="mt-2 text-2xl font-semibold text-[#1f1f1f]">
            {pkg.points}
            <span className="ml-1 text-sm font-normal text-[#5f6368]">点</span>
          </div>
          <div className="mt-1 text-sm text-[#5f6368]">
            {(pkg.priceCents / 100).toFixed(2)} {pkg.currency}
          </div>
          <button
            onClick={() => onPurchase(pkg.id)}
            disabled={isLoading}
            className="mt-4 w-full rounded-full bg-[#1a73e8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1558c0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            购买点数
          </button>
        </div>
      ))}
    </div>
  );
};
