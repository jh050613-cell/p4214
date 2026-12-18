/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Check,
  CheckCircle2,
  Pencil,
  RotateCcw,
  XCircle,
} from 'lucide-react';

interface CalculationResult {
  targetSales: number;
  currentSales: number;
  additionalSales: number;
  expectedTotalSales: number;
  isAchieved: boolean;
  shortfall: number;
  achievementRate: number;
  calculatedAt: string;
}

const MAKER_STORAGE_KEY = 'sales-target-checker-maker-name';

function formatManwon(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return rounded.toLocaleString('ko-KR', {
    maximumFractionDigits: 2,
  });
}

function parseNonNegativeNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

export default function App() {
  const [targetInput, setTargetInput] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('');
  const [additionalInput, setAdditionalInput] = useState<string>('');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [history, setHistory] = useState<CalculationResult[]>([]);

  const [makerName, setMakerName] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(MAKER_STORAGE_KEY);
      return saved && saved.trim() !== '' ? saved : '홍길동';
    } catch {
      return '홍길동';
    }
  });
  const [isEditingMaker, setIsEditingMaker] = useState<boolean>(false);
  const [makerDraft, setMakerDraft] = useState<string>(makerName);

  useEffect(() => {
    try {
      window.localStorage.setItem(MAKER_STORAGE_KEY, makerName);
    } catch {
      // Ignore storage failures in restricted environments
    }
  }, [makerName]);

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const targetSales = parseNonNegativeNumber(targetInput);
    const currentSales = parseNonNegativeNumber(currentInput);
    const additionalSales = parseNonNegativeNumber(additionalInput);

    if (targetSales === null || currentSales === null || additionalSales === null) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const expectedTotalSales = Math.round((currentSales + additionalSales) * 100) / 100;
    const isAchieved = expectedTotalSales >= targetSales;
    const shortfall = isAchieved
      ? 0
      : Math.round((targetSales - expectedTotalSales) * 100) / 100;

    const achievementRate =
      targetSales === 0
        ? 100
        : Math.round((expectedTotalSales / targetSales) * 1000) / 10;

    const now = new Date();
    const timeString = now.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const nextResult: CalculationResult = {
      targetSales,
      currentSales,
      additionalSales,
      expectedTotalSales,
      isAchieved,
      shortfall,
      achievementRate,
      calculatedAt: timeString,
    };

    setErrorMessage(null);
    setResult(nextResult);
    setHistory((prev) => [nextResult, ...prev].slice(0, 5));
  };

  const handleReset = () => {
    setTargetInput('');
    setCurrentInput('');
    setAdditionalInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const handleSaveMaker = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = makerDraft.trim();
    if (trimmed !== '') {
      setMakerName(trimmed);
    } else {
      setMakerDraft(makerName);
    }
    setIsEditingMaker(false);
  };

  const currentBarPercent =
    result && result.targetSales > 0
      ? Math.min(100, (result.currentSales / result.targetSales) * 100)
      : result && result.expectedTotalSales > 0
        ? 100
        : 0;

  const additionalBarPercent =
    result && result.targetSales > 0
      ? Math.min(
          Math.max(0, 100 - currentBarPercent),
          (result.additionalSales / result.targetSales) * 100,
        )
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-5xl px-6 py-8 sm:py-10">
        {/* 맨 위 제목 줄: 앱 제목과 유형(좌) + 제작자 표기(우) */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl whitespace-nowrap">
            월 목표 매출 달성 판정기 (C형)
          </h1>

          <div className="flex items-center gap-2 shrink-0">
            {isEditingMaker ? (
              <form onSubmit={handleSaveMaker} className="flex items-center gap-1.5">
                <label htmlFor="maker-name-input" className="text-sm font-medium text-slate-600 whitespace-nowrap">
                  제작자:
                </label>
                <input
                  id="maker-name-input"
                  type="text"
                  value={makerDraft}
                  onChange={(e) => setMakerDraft(e.target.value)}
                  placeholder="이름(한글)"
                  autoFocus
                  maxLength={20}
                  className="w-28 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="submit"
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-slate-900 px-2.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>적용</span>
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">
                  제작자:{makerName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMakerDraft(makerName);
                    setIsEditingMaker(true);
                  }}
                  title="제작자 이름(닉네임) 변경"
                  aria-label="제작자 이름 변경"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </header>

        {/* 메인 워크스페이스: 좌측 입력 폼 / 우측 판정 결과 */}
        <main className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* 입력 패널 */}
          <section
            aria-labelledby="input-section-title"
            className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6"
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-4">
              <h2 id="input-section-title" className="text-base font-semibold text-slate-900">
                매출 정보 입력
              </h2>
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                단위: 만원 · 0 이상 입력
              </span>
            </div>

            <form onSubmit={handleCalculate} noValidate className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="target-sales"
                  className="block text-sm font-medium text-slate-700"
                >
                  월 목표 매출
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="target-sales"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    placeholder="예: 5000"
                    className="font-mono-tabular block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-14 text-right text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-medium text-slate-500">
                    만원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="current-sales"
                  className="block text-sm font-medium text-slate-700"
                >
                  현재 달성 매출
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="current-sales"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    placeholder="예: 3200"
                    className="font-mono-tabular block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-14 text-right text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-medium text-slate-500">
                    만원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="additional-sales"
                  className="block text-sm font-medium text-slate-700"
                >
                  추가 계약 매출
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="additional-sales"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={additionalInput}
                    onChange={(e) => setAdditionalInput(e.target.value)}
                    placeholder="예: 1200"
                    className="font-mono-tabular block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-14 text-right text-base font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-medium text-slate-500">
                    만원
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  <span>계산하기</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>초기화</span>
                </button>
              </div>
            </form>
          </section>

          {/* 결과 및 판정 패널 */}
          <section
            aria-labelledby="result-section-title"
            aria-live="polite"
            className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6"
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 pb-4">
              <h2 id="result-section-title" className="text-base font-semibold text-slate-900">
                달성 판정 결과
              </h2>
              <span className="text-xs text-slate-500 whitespace-nowrap">
                예상 총매출 = 현재 달성 매출 + 추가 계약 매출
              </span>
            </div>

            {errorMessage ? (
              <div
                role="alert"
                className="mt-6 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-amber-900"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                <div>
                  <p className="text-base font-semibold">{errorMessage}</p>
                  <p className="mt-1 text-sm text-amber-800">
                    월 목표 매출, 현재 달성 매출, 추가 계약 매출에 빈칸이나 음수 없이 0 이상의 숫자를 입력해 주세요.
                  </p>
                </div>
              </div>
            ) : result ? (
              <div className="mt-6 space-y-6">
                {/* 핵심 판정 및 예상 총매출 요약 */}
                <div className="flex flex-col justify-between gap-6 border-b border-slate-100 pb-6 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-medium text-slate-500">예상 총매출</p>
                    <p className="font-mono-tabular mt-1 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                      {formatManwon(result.expectedTotalSales)}
                      <span className="ml-1.5 text-lg font-semibold text-slate-600">만원</span>
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs font-medium text-slate-500">판정</p>
                    <div
                      className={`mt-1 inline-flex items-center gap-2 text-xl font-bold sm:text-2xl ${
                        result.isAchieved ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {result.isAchieved ? (
                        <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-6 w-6 shrink-0" aria-hidden="true" />
                      )}
                      <span>{result.isAchieved ? '목표 달성' : '목표 미달'}</span>
                    </div>
                  </div>
                </div>

                {/* 부족분 안내: 목표 달성이 아닐 때만 표시 */}
                {!result.isAchieved && (
                  <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50/70 px-4 py-3.5 text-red-800">
                    <span className="text-sm font-medium">부족분 안내</span>
                    <span className="font-mono-tabular text-base font-bold text-red-700">
                      목표까지 {formatManwon(result.shortfall)}만원 부족
                    </span>
                  </div>
                )}

                {/* 목표 대비 달성률 시각화 바 */}
                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                    <span>목표 대비 진행 현황</span>
                    <span className="font-mono-tabular text-slate-900 font-semibold">
                      달성률 {result.achievementRate.toLocaleString('ko-KR')}%
                    </span>
                  </div>
                  <div
                    className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-valuenow={Math.min(100, Math.round(result.achievementRate))}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="목표 매출 달성률"
                  >
                    <div
                      style={{ width: `${currentBarPercent}%` }}
                      className="h-full bg-slate-800 transition-all duration-200"
                      title={`현재 달성 매출: ${formatManwon(result.currentSales)}만원`}
                    />
                    <div
                      style={{ width: `${additionalBarPercent}%` }}
                      className={`h-full transition-all duration-200 ${
                        result.isAchieved ? 'bg-emerald-600' : 'bg-blue-600'
                      }`}
                      title={`추가 계약 매출: ${formatManwon(result.additionalSales)}만원`}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-xs bg-slate-800" aria-hidden="true" />
                      현재 달성 매출
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className={`h-2 w-2 rounded-xs ${
                          result.isAchieved ? 'bg-emerald-600' : 'bg-blue-600'
                        }`}
                        aria-hidden="true"
                      />
                      추가 계약 매출
                    </span>
                  </div>
                </div>

                {/* 세부 내역 표 (중첩 카드 없이 깔끔한 1px 구분선 사용) */}
                <div className="border-t border-slate-100 pt-4">
                  <dl className="divide-y divide-slate-100 text-sm">
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-600">월 목표 매출</dt>
                      <dd className="font-mono-tabular font-semibold text-slate-900">
                        {formatManwon(result.targetSales)}만원
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-600">현재 달성 매출</dt>
                      <dd className="font-mono-tabular font-medium text-slate-800">
                        {formatManwon(result.currentSales)}만원
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-600">추가 계약 매출</dt>
                      <dd className="font-mono-tabular font-medium text-slate-800">
                        + {formatManwon(result.additionalSales)}만원
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="font-semibold text-slate-900">예상 총매출</dt>
                      <dd className="font-mono-tabular font-bold text-slate-950">
                        {formatManwon(result.expectedTotalSales)}만원
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            ) : (
              <div className="mt-6 py-10 text-center">
                <p className="text-sm font-medium text-slate-700">
                  왼쪽 입력칸에 매출 금액을 입력한 뒤 <span className="font-semibold text-slate-900">'계산하기'</span> 버튼을 눌러 주세요.
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  예상 총매출과 목표 달성 판정, 미달 시 목표까지의 부족액이 표시됩니다.
                </p>
              </div>
            )}

            {/* 최근 계산 기록 (계산 수행 후에만 표시) */}
            {history.length > 0 && (
              <div className="mt-8 border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-500">최근 계산 기록</h3>
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="text-xs text-slate-400 transition-colors hover:text-slate-700"
                  >
                    기록 비우기
                  </button>
                </div>
                <ul className="mt-3 divide-y divide-slate-100 text-xs">
                  {history.map((item, index) => (
                    <li
                      key={`${item.calculatedAt}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <div className="flex items-center gap-2 text-slate-600">
                        <span className="font-mono-tabular text-slate-400">{item.calculatedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          목표 {formatManwon(item.targetSales)}만원 / 예상 {formatManwon(item.expectedTotalSales)}만원
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {!item.isAchieved && (
                          <span className="font-mono-tabular text-red-600">
                            {formatManwon(item.shortfall)}만원 부족
                          </span>
                        )}
                        <span
                          className={`font-semibold ${
                            item.isAchieved ? 'text-emerald-600' : 'text-red-600'
                          }`}
                        >
                          {item.isAchieved ? '목표 달성' : '목표 미달'}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
