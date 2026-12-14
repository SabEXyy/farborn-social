import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[80vh] bg-[#000000] text-white pt-28 pb-16 px-4 flex flex-col items-center justify-center text-center space-y-5">
      <span className="font-mono text-xs uppercase tracking-widest text-[#F5005C]">
        [ ERROR 404 // SIGNAL LOST ]
      </span>
      <h1 className="font-display font-extrabold text-6xl sm:text-8xl tracking-tighter">
        404
      </h1>
      <p className="font-mono text-xs text-white/70 max-w-md">
        The requested node or transmission route does not exist on this frequency.
      </p>
      <Link
        to="/feed"
        className="px-6 py-3 bg-[#00FF85] text-black font-mono text-xs font-bold uppercase tracking-widest hover:bg-white transition"
      >
        [ RETURN TO FEED ]
      </Link>
    </div>
  );
}
