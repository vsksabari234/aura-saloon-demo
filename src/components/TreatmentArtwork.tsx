export function TreatmentArtwork() {
  return (
    <div
      aria-label="Restorative hair treatment ritual illustration"
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0E0E0E] p-8"
    >
      <svg
        viewBox="0 0 400 300"
        className="absolute inset-0 h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M124 256V132C124 90 158 56 200 56C242 56 276 90 276 132V256"
          stroke="#F2EDE4"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
        <path
          d="M138 256V136C138 101.8 165.8 74 200 74C234.2 74 262 101.8 262 136V256"
          stroke="#B8924A"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <path
          d="M200 104C200 104 176 138 176 160C176 173.25 186.75 184 200 184C213.25 184 224 173.25 224 160C224 138 200 104 200 104Z"
          stroke="#F2EDE4"
          strokeWidth="1.5"
          strokeOpacity="0.85"
        />
        <path
          d="M200 124V212"
          stroke="#B8924A"
          strokeWidth="1.2"
          strokeOpacity="0.8"
        />
        <line x1="88" y1="256" x2="312" y2="256" stroke="#F2EDE4" strokeOpacity="0.25" strokeWidth="1" />
      </svg>

      <div className="relative z-10 mt-36 text-center">
        <p className="font-display text-xl font-bold uppercase tracking-[0.14em] text-[#F2EDE4]">
          Bond &amp; Scalp Repair
        </p>
        <p className="mt-1 font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#B8924A]">
          Botanical Treatment
        </p>
      </div>
    </div>
  );
}
