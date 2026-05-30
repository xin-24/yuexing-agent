export type Scenario = "family" | "friends";

interface ScenarioSwitchProps {
  disabled?: boolean;
  value: Scenario;
  onChange: (value: Scenario) => void;
}

const options: Array<{ description: string; label: string; value: Scenario }> = [
  { label: "亲子家庭", description: "半日轻松出行", value: "family" },
  { label: "朋友聚会", description: "晚餐聊天安排", value: "friends" },
];

export function ScenarioSwitch({
  disabled = false,
  value,
  onChange,
}: ScenarioSwitchProps) {
  const activeOption = options.find((option) => option.value === value);

  return (
    <div className="scenario-section">
      <div className="scenario-heading">
        <p className="scenario-label">选择出行场景</p>
        <p className="scenario-current" aria-live="polite">
          当前：{activeOption?.label}
        </p>
      </div>
      <div className="scenario-switch" aria-label="出行场景切换">
        {options.map((option) => (
          <button
            aria-pressed={option.value === value}
            className={option.value === value ? "active" : ""}
            disabled={disabled}
            key={option.value}
            onClick={() => onChange(option.value)}
            type="button"
          >
            <span>{option.label}</span>
            <small>{option.description}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
