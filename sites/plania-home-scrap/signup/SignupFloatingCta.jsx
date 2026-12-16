import SignupCta from './SignupCta';

export default function SignupFloatingCta() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#5E1D1D]/15 bg-[#FAF6F1]/95 backdrop-blur px-4 pt-3"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto w-full max-w-[420px]">
        <SignupCta label="לרשימת המתעניינות" />
      </div>
    </div>
  );
}