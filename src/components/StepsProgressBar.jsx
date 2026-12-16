import { Fragment } from 'react';
import { ChevronRight } from 'lucide-react';

const STEPS = [1, 2, 3, 4, 5];

export default function StepsProgressBar({ activeStep, onStepChange }) {
  return (
    <nav aria-label="Design steps" className="sm:hidden border-b border-sand bg-porcelain/95 px-3 py-1.5">
      <ol className="flex items-center justify-between gap-1">
        {STEPS.map((n, idx) => {
          const active = activeStep === n;
          const done = activeStep && n < activeStep;
          return (
            <Fragment key={n}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-taupe/60 shrink-0" />}
              <li>
                <button
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  onClick={() => onStepChange(n)}
                  className={`w-9 h-9 rounded-full text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
                    active
                      ? 'bg-espresso text-porcelain shadow-sm'
                      : done
                        ? 'bg-terracotta-soft text-espresso border border-terracotta/40'
                        : 'bg-white text-taupe border border-sand'
                  }`}
                >
                  {n}
                </button>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}