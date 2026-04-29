import { createRoot } from "react-dom/client";
import "./styles.css";

const App = () => {
  const { count, increment } = useCounter(1);

  return (
    <main>
      <h1>Vite React Auto Import Example</h1>
      <CounterCard value={count} onIncrement={increment} />
    </main>
  );
};

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(<App />);
