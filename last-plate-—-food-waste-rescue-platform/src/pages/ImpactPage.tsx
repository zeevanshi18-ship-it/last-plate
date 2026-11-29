import React, { useState } from 'react';
import { Award, Leaf, Scale, Truck, Users, Utensils } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  LEADERBOARD_DATA,
  MONTHLY_IMPACT_SERIES,
  WEEKLY_MEALS_SERIES,
} from '../data/seedData';

export const ImpactPage: React.FC = () => {
  const { impactSummary, listings, reservations } = useApp();
  const [chartMetric, setChartMetric] = useState<'meals' | 'donations'>('meals');

  const maxMonthlyVal = Math.max(
    ...MONTHLY_IMPACT_SERIES.map((d) => (chartMetric === 'meals' ? d.meals : d.donations)),
    1
  );
  const maxWeeklyVal = Math.max(...WEEKLY_MEALS_SERIES.map((d) => d.meals), 1);

  const sortedCategories = [...impactSummary.categoryBreakdown].sort(
    (a, b) => b.portions - a.portions
  );
  const maxCategoryPortions = Math.max(...sortedCategories.map((c) => c.portions), 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#215C45]">
            Citywide Food Rescue Analytics · Demo Baseline + Live Actions
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E] mt-1">
            Community Impact Dashboard
          </h1>
          <p className="text-sm text-[#52635B] mt-1 max-w-2xl">
            Combined metrics calculated dynamically from your live reservations ({reservations.length}{' '}
            recorded) and {listings.length} active/demo listings alongside our Jaipur historical
            sample baseline.
          </p>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white border border-[#E6E2D6] rounded-xl p-4 space-y-1">
          <Utensils className="w-4 h-4 text-[#215C45]" />
          <p className="text-xs text-[#52635B] pt-1">Total Meals Rescued</p>
          <p className="font-display text-2xl font-bold text-[#16241E] tabular-nums">
            {impactSummary.totalMealsRescued.toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-[#E6E2D6] rounded-xl p-4 space-y-1">
          <Scale className="w-4 h-4 text-[#215C45]" />
          <p className="text-xs text-[#52635B] pt-1">Food Saved</p>
          <p className="font-display text-2xl font-bold text-[#215C45] tabular-nums">
            {impactSummary.kgFoodSaved.toLocaleString()} kg
          </p>
        </div>
        <div className="bg-white border border-[#E6E2D6] rounded-xl p-4 space-y-1">
          <Truck className="w-4 h-4 text-[#D96B38]" />
          <p className="text-xs text-[#52635B] pt-1">Successful Pickups</p>
          <p className="font-display text-2xl font-bold text-[#16241E] tabular-nums">
            {impactSummary.successfulPickups.toLocaleString()}
          </p>
        </div>
        <div className="bg-white border border-[#E6E2D6] rounded-xl p-4 space-y-1">
          <Users className="w-4 h-4 text-[#215C45]" />
          <p className="text-xs text-[#52635B] pt-1">Food Donors</p>
          <p className="font-display text-2xl font-bold text-[#16241E] tabular-nums">
            {impactSummary.totalDonors}
          </p>
        </div>
        <div className="bg-white border border-[#E6E2D6] rounded-xl p-4 space-y-1">
          <Award className="w-4 h-4 text-[#D96B38]" />
          <p className="text-xs text-[#52635B] pt-1">Active Volunteers</p>
          <p className="font-display text-2xl font-bold text-[#16241E] tabular-nums">
            {impactSummary.totalVolunteers}
          </p>
        </div>
        <div className="bg-[#215C45] text-white rounded-xl p-4 space-y-1">
          <Leaf className="w-4 h-4 text-[#C9E66B]" />
          <p className="text-xs text-white/80 pt-1">Est. CO₂ Prevented</p>
          <p className="font-display text-2xl font-bold text-[#C9E66B] tabular-nums">
            {impactSummary.co2PreventedKg.toLocaleString()} kg
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Donations / Meals Chart */}
        <div className="lg:col-span-7 bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#16241E]">
                Monthly Rescue Trend (Sample Historical + Live)
              </h2>
              <p className="text-xs text-[#52635B]">June – November 2026 trajectory</p>
            </div>
            <div className="flex p-1 bg-[#FAF8F2] border border-[#E6E2D6] rounded-lg text-xs">
              <button
                onClick={() => setChartMetric('meals')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  chartMetric === 'meals' ? 'bg-white text-[#16241E] shadow-xs' : 'text-[#52635B]'
                }`}
              >
                Meals Rescued
              </button>
              <button
                onClick={() => setChartMetric('donations')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  chartMetric === 'donations'
                    ? 'bg-white text-[#16241E] shadow-xs'
                    : 'text-[#52635B]'
                }`}
              >
                Donations Listed
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-3 items-end h-52 pt-4">
            {MONTHLY_IMPACT_SERIES.map((row) => {
              const val = chartMetric === 'meals' ? row.meals : row.donations;
              const pct = Math.max(12, Math.round((val / maxMonthlyVal) * 100));
              return (
                <div key={row.month} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-mono-num font-semibold text-[#16241E]">
                    {val.toLocaleString()}
                  </span>
                  <div className="w-full max-w-[48px] bg-[#FAF8F2] rounded-t-lg h-36 flex items-end overflow-hidden border border-[#E6E2D6]">
                    <div
                      className="w-full bg-[#215C45] hover:bg-[#D96B38] transition-all duration-300 rounded-t-md"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[#52635B]">{row.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Meals Rescued Per Week */}
        <div className="lg:col-span-5 bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-bold text-[#16241E]">
              Meals Rescued Per Week (Sample)
            </h2>
            <p className="text-xs text-[#52635B]">Peak rescue activity occurs Friday–Saturday</p>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-52 pt-4">
            {WEEKLY_MEALS_SERIES.map((row) => {
              const pct = Math.max(15, Math.round((row.meals / maxWeeklyVal) * 100));
              return (
                <div key={row.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[11px] font-mono-num font-semibold text-[#16241E]">
                    {row.meals}
                  </span>
                  <div className="w-full bg-[#FAF8F2] rounded-t-md h-36 flex items-end overflow-hidden border border-[#E6E2D6]">
                    <div
                      className="w-full bg-[#C9E66B] border-t-2 border-[#215C45] transition-all duration-300"
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#52635B]">{row.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category Distribution & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Food Category Distribution */}
        <div className="lg:col-span-5 bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#16241E]">
              Live Food Category Distribution
            </h2>
            <p className="text-xs text-[#52635B]">
              Calculated directly from active & donated listings
            </p>
          </div>

          <div className="space-y-3">
            {sortedCategories.map((item) => {
              const widthPct = Math.max(4, Math.round((item.portions / maxCategoryPortions) * 100));
              return (
                <div key={item.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#16241E]">{item.category}</span>
                    <span className="text-[#52635B] tabular-nums">
                      {item.portions} portions ({item.count} listings)
                    </span>
                  </div>
                  <div className="h-2 bg-[#FAF8F2] rounded-full overflow-hidden border border-[#E6E2D6]">
                    <div
                      className="h-full bg-[#215C45] rounded-full transition-all duration-300"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Community Contribution Leaderboard */}
        <div className="lg:col-span-7 bg-white border border-[#E6E2D6] rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-[#16241E]">
              Top Donors & Volunteers Leaderboard (Demo)
            </h2>
            <p className="text-xs text-[#52635B]">
              Recognizing consistent surplus donors and NGO collection fleets in Jaipur
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6E2D6] text-xs text-[#52635B]">
                  <th className="py-2.5 pr-3 font-medium">Rank</th>
                  <th className="py-2.5 pr-3 font-medium">Contributor</th>
                  <th className="py-2.5 pr-3 font-medium">Area</th>
                  <th className="py-2.5 pr-3 font-medium text-right">Meals</th>
                  <th className="py-2.5 font-medium text-right">Kg Saved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2D6] text-sm">
                {LEADERBOARD_DATA.map((entry, idx) => (
                  <tr key={entry.id} className="hover:bg-[#FAF8F2] transition-colors">
                    <td className="py-3 pr-3 font-mono-num font-bold text-[#215C45]">
                      #{idx + 1}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-[#16241E]">{entry.name}</p>
                      <p className="text-xs text-[#52635B]">
                        {entry.role} · {entry.badge}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-xs text-[#52635B]">{entry.location}</td>
                    <td className="py-3 pr-3 text-right font-mono-num font-semibold text-[#16241E]">
                      {entry.meals.toLocaleString()}
                    </td>
                    <td className="py-3 text-right font-mono-num text-[#215C45] font-semibold">
                      {entry.kgSaved} kg
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
