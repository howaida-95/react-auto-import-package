type CounterCardProps = {
  value: number;
  onIncrement: () => void;
};

export const CounterCard = ({ value, onIncrement }: CounterCardProps) => {
  return (
    <section>
      <h2>Counter</h2>
      <p>{value}</p>
      <button onClick={onIncrement} type="button">
        Increment
      </button>
    </section>
  );
};
