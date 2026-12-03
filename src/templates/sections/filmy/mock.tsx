/** Compact, data-free miniature used on the marketing design catalogue: a blockbuster poster in velvet red and gold. */
export function FilmyMock() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#120708] text-[#fff1d6]">
      <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_38%,#a3182b_0%,#6a0d18_42%,#240709_80%)]" />
      <div className="absolute inset-x-0 top-[7%] text-center">
        <p className="font-display text-[0.38rem] tracking-[0.22em] text-[#ffe08a] uppercase">Malhotra &amp; Sharma families present</p>
      </div>
      <div className="absolute inset-x-0 top-[26%] flex flex-col items-center text-center">
        <p className="text-[0.4rem] tracking-[0.3em] uppercase">Starring</p>
        <p className="font-display mt-1 text-[0.8rem] leading-none text-[#ff5c8a]">Kabir ❤ Riya</p>
        <p className="font-display mt-2 bg-gradient-to-b from-[#fff6c9] via-[#f5c542] to-[#a6700f] bg-clip-text text-[2.3rem] leading-[0.82] text-transparent">FILMY<br />FOREVER</p>
        <p className="mt-2 max-w-[18ch] text-[0.4rem] text-[#fff1d6]/65 italic">Ek local train. Do dil. Aur ek bahut, bahut badi shaadi.</p>
        <p className="mt-2 -rotate-2 border border-[#f5c542] px-1.5 py-0.5 text-[0.5rem] tracking-[0.1em] text-[#f5c542] uppercase">In mandaps 06 · 02 · 2027</p>
      </div>
      <p className="absolute inset-x-0 bottom-[7%] px-3 text-center text-[0.3rem] leading-tight tracking-[0.06em] text-[#fff1d6]/60 uppercase">A Wediza production · story Kabir &amp; Riya · filmed on location in Mumbai</p>
    </div>
  );
}
