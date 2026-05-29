export type Scenario = "family" | "friends";

interface ScenarioSwitchProps {
  value: Scenario;
  onChange: (value: Scenario) => void;
}

const options: Array<{ label: string; value: Scenario }> = [
  { label: "亲子家庭", value: "family" },
  { label: "朋友聚会", value: "friends" },
];

export function ScenarioSwitch({ value, onChange }: ScenarioSwitchProps) {
  return (
    <div className="scenario-switch" aria-label="场景切换">
      {options.map((option) => (
        <button
          className={option.value === value ? "active" : ""}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
