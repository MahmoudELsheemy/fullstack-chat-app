const AuthImagePattern = ({ title, subtitle }) => {
  return (
    <div className="  hidden lg:flex items-center justify-center bg-slate-950  p-12">
      <div className="max-w-md text-center">
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[...Array(9)].map((_, i) => (
            <div
              key={i}
              className={`aspect-square rounded-2xl bg-primary/50 ${
                i % 2 === 0 ? "animate-pulse" : ""
              }`}
            />
          ))}
        </div>
        <h2 className="text-white text-2xl mb-4 font-bold">{title}</h2>
        <p className="text-gray-400 text-lg">{subtitle}</p>
      </div>
    </div>
  );
};

export default AuthImagePattern;
