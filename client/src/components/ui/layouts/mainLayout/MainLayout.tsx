import { Navbar } from "@/components/Navbar";

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="MainLayout">
      <div className="sticky top-0 z-50">
        <Navbar />
      </div>
      {children}
    </div>
  );
};
