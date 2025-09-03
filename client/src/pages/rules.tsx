import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Rules() {
  const rules = [
    {
      icon: "🏆",
      title: "General Rules",
      items: [
        "Be respectful to all participants",
        "No cheating or exploiting allowed",
        "Follow game-specific regulations",
        "Disputes handled by admin team",
        "Have fun and enjoy the cookies! 🍪"
      ]
    },
    {
      icon: "⏰",
      title: "Timing & Schedule",
      items: [
        "Registration closes 1 hour before start",
        "Players must be online 15 minutes early",
        "Default win after 10 minutes no-show",
        "Matches follow bracket schedule",
        "Finals are best of 5 rounds"
      ]
    },
    {
      icon: "🎮",
      title: "Game Settings",
      items: [
        "Standard competitive settings",
        "No custom configs allowed",
        "Server region decided by bracket",
        "Screenshots required for disputes",
        "Admin reserves final judgment"
      ]
    },
    {
      icon: "💰",
      title: "Prizes & Rewards",
      items: [
        "Winners receive announced prize",
        "Leaderboard points for all participants",
        "Special badges for achievements",
        "Monthly bonus rewards",
        "Cookie-themed virtual trophies!"
      ]
    }
  ];

  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-heading text-primary mb-4" data-testid="text-page-title">
            Tournament Rules
          </h1>
          <p className="text-lg text-muted-foreground">
            Sweet guidelines for fair play!
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {rules.map((ruleCategory, index) => (
              <Card 
                key={index} 
                className="hover-lift transition-all-smooth border border-border"
                data-testid={`card-rules-${ruleCategory.title.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <CardHeader>
                  <div className="text-3xl mb-4">{ruleCategory.icon}</div>
                  <CardTitle className="text-xl font-semibold text-foreground">
                    {ruleCategory.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {ruleCategory.items.map((item, itemIndex) => (
                      <li 
                        key={itemIndex}
                        className="text-muted-foreground flex items-start"
                        data-testid={`rule-item-${itemIndex}`}
                      >
                        <span className="text-primary mr-2 mt-1">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="text-center text-xl font-semibold text-foreground">
                Code of Conduct
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none text-muted-foreground">
              <p className="mb-4">
                Cookie's Tournaments is committed to providing a safe, inclusive, and enjoyable environment for all participants. 
                By joining our platform, you agree to treat all community members with respect and maintain the sweet spirit of competition.
              </p>
              <p className="mb-4">
                Any form of harassment, discrimination, or unsportsmanlike conduct will result in immediate disqualification 
                and potential permanent ban from the platform. Remember, we're all here to have fun and share our love for gaming and cookies!
              </p>
              <p className="text-center font-medium text-primary">
                May the best cookie win! 🍪🏆
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
