import SmartPassApp from "../components/SmartPassApp";
import ThemeProvider from "../components/ThemeProvider";

const Index = () => {
  return (
    <ThemeProvider>
      <div className="min-h-screen flex items-center justify-center bg-gradient-security p-4">
        <SmartPassApp />
      </div>
    </ThemeProvider>
  );
};

export default Index;
