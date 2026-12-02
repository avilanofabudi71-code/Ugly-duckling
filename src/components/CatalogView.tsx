import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  BEHAVIOR_INDICATORS,
  PANCASILA_DIMENSIONS
} from '../data/edusparcCatalog';

interface CatalogViewProps {
  onUseIndicator: (indicatorCode: string) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({ onUseIndicator }) => {
  const [typeFilter, setTypeFilter] = useState<'all' | 'positive' | 'negative'>('all');
  const [dimensionFilter, setDimensionFilter] = useState<string>('Semua');

  const items = useMemo(() => {
    return BEHAVIOR_INDICATORS.filter((item) => {
      const matchType = typeFilter === 'all' || item.type === typeFilter;
      const matchDim =
        dimensionFilter === 'Semua' || item.dimension === dimensionFilter;
      return matchType && matchDim;
    });
  }, [typeFilter, dimensionFilter]);

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
            Katalog Poin Karakter &amp; Tata Tertib SMPN 4 Jember
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Acuan bobot poin apresiasi positif dan catatan pembinaan berbasis Profil
            Pelajar Pancasila
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                typeFilter === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Semua
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('positive')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                typeFilter === 'positive'
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Apresiasi (+)
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('negative')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                typeFilter === 'negative'
                  ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Tata Tertib (-)
            </button>
          </div>

          <select
            value={dimensionFilter}
            onChange={(e) => setDimensionFilter(e.target.value)}
            aria-label="Filter dimensi"
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="Semua">Semua Dimensi</option>
            {PANCASILA_DIMENSIONS.map((d) => (
              <option key={d.name} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 px-5">Kode</th>
                <th className="py-3 px-4">Indikator Perilaku</th>
                <th className="py-3 px-4">Dimensi Karakter</th>
                <th className="py-3 px-4 text-right">Bobot Poin</th>
                <th className="py-3 px-5 text-right">Gunakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {items.map((item) => (
                <tr
                  key={item.code}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <td className="py-3 px-5 font-mono-num text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {item.code}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.description}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {item.dimension}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num font-semibold text-xs whitespace-nowrap">
                    <span
                      className={
                        item.type === 'positive'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }
                    >
                      {item.pointsDelta > 0
                        ? `+${item.pointsDelta}`
                        : item.pointsDelta}
                    </span>
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onUseIndicator(item.code)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      <span>Catat</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
