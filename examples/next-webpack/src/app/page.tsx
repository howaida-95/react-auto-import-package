"use client";

import { CounterCard } from "../components/CounterCard";
import { useCounter } from "../hooks/useCounter";

const Page = () => {
  const { count, increment } = useCounter(2);

  return (
    <main>
      <h1>Next.js Auto Import Example</h1>
      <CounterCard value={count} onIncrement={increment} />
    </main>
  );
};

export default Page;
