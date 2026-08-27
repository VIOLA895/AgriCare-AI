import { Bug, CloudSun, Leaf, PawPrint, ArrowUpRight } from "lucide-react";

type WelcomeScreenProps = {
  onSuggestion: (message: string) => void;
};

const suggestions = [
  {
    title: "Crop Health",
    description: "Get help understanding crop symptoms and plant health.",
    prompt:
      "My crop is showing unusual symptoms. Can you help me figure out what might be wrong?",
    icon: Leaf,
  },
  {
    title: "Pests & Diseases",
    description: "Learn about possible pests, diseases, and prevention.",
    prompt:
      "I think my crops may have a pest or disease problem. What should I check?",
    icon: Bug,
  },
  {
    title: "Livestock Care",
    description: "Get guidance about common livestock care concerns.",
    prompt:
      "I have a livestock health concern. What information should I check first?",
    icon: PawPrint,
  },
  {
    title: "Farm & Weather",
    description: "Make better farming decisions around weather and seasons.",
    prompt:
      "What farming activities should I consider based on the current season and weather?",
    icon: CloudSun,
  },
];

function WelcomeScreen({ onSuggestion }: WelcomeScreenProps) {
  return (
    <div className="welcome">
      <div className="welcome-mark">
        <Leaf size={27} strokeWidth={1.8} />
      </div>

      <div className="welcome-eyebrow">AGRICULTURAL ASSISTANT</div>

      <h2>
        How can we help
        <br />
        your farm?
      </h2>

      <p className="welcome-description">
        Ask AgriCare AI about crops, livestock, pests, diseases, weather, or
        everyday farm decisions.
      </p>

      <div className="suggestions">
        {suggestions.map((suggestion) => {
          const Icon = suggestion.icon;

          return (
            <button
              key={suggestion.title}
              className="suggestion-card"
              onClick={() => onSuggestion(suggestion.prompt)}
            >
              <div className="suggestion-top">
                <div className="suggestion-icon">
                  <Icon size={19} strokeWidth={1.8} />
                </div>

                <ArrowUpRight className="suggestion-arrow" size={17} />
              </div>

              <div className="suggestion-title">{suggestion.title}</div>

              <div className="suggestion-description">
                {suggestion.description}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default WelcomeScreen;
