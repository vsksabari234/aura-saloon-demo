import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { EXPERT_PROFILES } from '../data/salonData';

interface ExpertsSectionProps {
  onEnquireStylist: (stylistId: string, serviceId: string) => void;
}

export function ExpertsSection({ onEnquireStylist }: ExpertsSectionProps) {
  const [activeId, setActiveId] = useState<string>(EXPERT_PROFILES[0].id);
  const activeExpert =
    EXPERT_PROFILES.find((item) => item.id === activeId) ?? EXPERT_PROFILES[0];

  return (
    <section
      id="experts"
      aria-labelledby="experts-heading"
      className="bg-[#070707] text-[#F2EDE4] py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="pb-14">
          <h2
            id="experts-heading"
            className="font-display text-[clamp(2.6rem,5.4vw,4.5rem)] font-bold uppercase leading-[0.94] tracking-[-0.015em] text-[#F2EDE4]"
          >
            Our Experts
          </h2>
          <span aria-hidden="true" className="mt-5 block h-px w-16 bg-[#B8924A]" />
        </div>

        {/* Interactive Minimal Typographic Roster + Featured Preview Plate */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-stretch">
          {/* Left: Calm ruled roster list */}
          <div className="lg:col-span-7 divide-y divide-[#F2EDE4]/15 border-y border-[#F2EDE4]/15">
            {EXPERT_PROFILES.map((expert, idx) => {
              const isSelected = expert.id === activeId;
              return (
                <button
                  key={expert.id}
                  type="button"
                  onMouseEnter={() => setActiveId(expert.id)}
                  onClick={() => setActiveId(expert.id)}
                  aria-pressed={isSelected}
                  className={`flex w-full items-baseline gap-6 py-7 md:py-9 text-left transition-colors cursor-pointer group ${
                    isSelected ? 'text-[#F2EDE4]' : 'text-[#8C857A]'
                  }`}
                >
                  <span
                    className={`font-display text-lg font-semibold tabular-nums transition-colors ${
                      isSelected ? 'text-[#B8924A]' : 'text-[#5C574F]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="flex-1">
                    <h3 className="font-display text-3xl md:text-4xl font-bold uppercase tracking-[0.01em] transition-colors group-hover:text-[#F2EDE4]">
                      {expert.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#9E978B]">
                      {expert.speciality}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Calm Featured Artist Folio Plate */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#F2EDE4] text-[#0F0F0F] p-8 md:p-12">
            <div className="border-b border-[#0F0F0F]/15 pb-4">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7D6438]">
                {activeExpert.role}
              </span>
            </div>

            <div className="my-10 flex items-center justify-center py-4">
              <div className="flex h-44 w-36 items-center justify-center rounded-t-full border-2 border-[#0F0F0F] bg-[#070707]">
                <span className="font-display text-6xl font-bold tracking-[0.06em] text-[#F2EDE4]">
                  {activeExpert.initials}
                </span>
              </div>
            </div>

            <div>
              <h3 className="font-display text-3xl font-bold uppercase text-[#0F0F0F]">
                {activeExpert.name}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#3D3934]">{activeExpert.bio}</p>
              <p className="mt-3 text-xs font-medium uppercase tracking-[0.12em] text-[#7D6438]">
                {activeExpert.experience}
              </p>
              <button
                type="button"
                onClick={() =>
                  onEnquireStylist(activeExpert.id, activeExpert.relatedServiceId)
                }
                className="mt-7 inline-flex w-full items-center justify-center gap-2 bg-[#070707] px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#F2EDE4] transition-colors hover:bg-[#B8924A] hover:text-[#070707] cursor-pointer"
              >
                <span>Request Appointment</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
