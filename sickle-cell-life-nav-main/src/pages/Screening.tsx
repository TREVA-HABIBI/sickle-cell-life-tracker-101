import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Question {
  id: string;
  text: string;
  options: { label: string; score: number }[];
}

const questions: Question[] = [
  {
    id: "q1",
    text: "Do you experience frequent episodes of unexplained pain (especially in bones, chest, or joints)?",
    options: [
      { label: "Never", score: 0 },
      { label: "Rarely", score: 1 },
      { label: "Sometimes", score: 2 },
      { label: "Frequently", score: 3 },
    ],
  },
  {
    id: "q2",
    text: "Have you been diagnosed with anemia or do you often feel unusually fatigued?",
    options: [
      { label: "No", score: 0 },
      { label: "Mild fatigue sometimes", score: 1 },
      { label: "Moderate fatigue often", score: 2 },
      { label: "Severe / diagnosed anemia", score: 3 },
    ],
  },
  {
    id: "q3",
    text: "Do you have a family history of sickle cell disease or sickle cell trait?",
    options: [
      { label: "No known history", score: 0 },
      { label: "Not sure", score: 1 },
      { label: "One parent / sibling", score: 2 },
      { label: "Both parents / multiple relatives", score: 3 },
    ],
  },
  {
    id: "q4",
    text: "Have you experienced swelling in hands or feet, especially as a child?",
    options: [
      { label: "Never", score: 0 },
      { label: "Rarely", score: 1 },
      { label: "Sometimes", score: 2 },
      { label: "Frequently", score: 3 },
    ],
  },
  {
    id: "q5",
    text: "Do you have frequent infections or a history of a weakened immune system?",
    options: [
      { label: "No", score: 0 },
      { label: "Occasionally", score: 1 },
      { label: "Often", score: 2 },
      { label: "Very frequently", score: 3 },
    ],
  },
  {
    id: "q6",
    text: "Have you noticed yellowing of the skin or eyes (jaundice)?",
    options: [
      { label: "Never", score: 0 },
      { label: "Once or twice", score: 1 },
      { label: "Several times", score: 2 },
      { label: "Frequently", score: 3 },
    ],
  },
  {
    id: "q7",
    text: "Do you experience shortness of breath during normal activities?",
    options: [
      { label: "Never", score: 0 },
      { label: "With heavy exercise only", score: 1 },
      { label: "With moderate activity", score: 2 },
      { label: "Even at rest", score: 3 },
    ],
  },
  {
    id: "q8",
    text: "What is your known genotype (if tested)?",
    options: [
      { label: "AA (normal)", score: 0 },
      { label: "Not tested / unknown", score: 1 },
      { label: "AS (carrier/trait)", score: 2 },
      { label: "SS / SC / other variant", score: 3 },
    ],
  },
];

function getRiskLevel(score: number) {
  if (score <= 6) return { level: "Low Risk", color: "text-success", bgColor: "bg-success/10", icon: CheckCircle2, description: "Based on your responses, your risk for sickle cell disease appears low. However, if you have any concerns, we recommend confirming with a genotype test at a hospital." };
  if (score <= 14) return { level: "Moderate Risk", color: "text-warning", bgColor: "bg-warning/10", icon: AlertTriangle, description: "Your responses suggest a moderate risk. We strongly recommend getting a genotype test and speaking with a genetic counselor to better understand your status." };
  return { level: "High Risk", color: "text-destructive", bgColor: "bg-destructive/10", icon: AlertCircle, description: "Your responses indicate a high risk for sickle cell disease or trait. Please seek medical consultation and genetic testing as soon as possible." };
}

const Screening = () => {
  const { user } = useAuth();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResults, setShowResults] = useState(false);

  const question = questions[currentQ];
  const progress = ((currentQ + (showResults ? 1 : 0)) / questions.length) * 100;

  const handleNext = () => {
    if (selectedOption === null) return;
    const newAnswers = { ...answers, [question.id]: selectedOption };
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      setShowResults(true);
      // Save results if logged in
      if (user) {
        const totalScore = Object.values(newAnswers).reduce((a, b) => a + b, 0);
        const risk = getRiskLevel(totalScore);
        supabase.from("screening_results").insert({
          user_id: user.id,
          score: totalScore,
          max_score: questions.length * 3,
          risk_level: risk.level,
          answers: newAnswers,
        }).then(({ error }) => {
          if (error) toast.error("Failed to save results");
          else toast.success("Results saved to your account!");
        });
      }
      setShowResults(true);
    }
  };

  const handleBack = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
      setSelectedOption(answers[questions[currentQ - 1].id] ?? null);
    }
  };

  const handleRestart = () => {
    setCurrentQ(0);
    setAnswers({});
    setSelectedOption(null);
    setShowResults(false);
  };

  const totalScore = Object.values(answers).reduce((a, b) => a + b, 0);
  const risk = getRiskLevel(totalScore);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">Sickle Cell Risk Screening</h1>
            <p className="text-muted-foreground">Answer these questions to assess your potential risk. This is not a diagnosis.</p>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-muted rounded-full mb-8 overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <AnimatePresence mode="wait">
            {!showResults ? (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-card rounded-xl border p-6 md:p-8 shadow-[var(--card-shadow)]"
              >
                <p className="text-xs text-muted-foreground mb-2">Question {currentQ + 1} of {questions.length}</p>
                <h2 className="font-sans text-lg font-semibold mb-6">{question.text}</h2>
                <div className="space-y-3">
                  {question.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedOption(opt.score)}
                      className={`w-full text-left p-4 rounded-lg border text-sm font-medium transition-all ${
                        selectedOption === opt.score
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:border-primary/30 text-foreground"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between mt-8">
                  <Button variant="ghost" onClick={handleBack} disabled={currentQ === 0}>
                    <ChevronLeft className="w-4 h-4 mr-1" /> Back
                  </Button>
                  <Button onClick={handleNext} disabled={selectedOption === null}>
                    {currentQ === questions.length - 1 ? "See Results" : "Next"} <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="bg-card rounded-xl border p-6 md:p-8 shadow-[var(--card-shadow)]"
              >
                <div className={`flex items-center gap-3 p-4 rounded-lg ${risk.bgColor} mb-6`}>
                  <risk.icon className={`w-8 h-8 ${risk.color}`} />
                  <div>
                    <h2 className={`text-xl font-bold ${risk.color}`}>{risk.level}</h2>
                    <p className="text-sm text-muted-foreground">Score: {totalScore} / {questions.length * 3}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">{risk.description}</p>

                <div className="bg-muted rounded-lg p-4 mb-6">
                  <h3 className="font-sans font-semibold text-sm mb-2">What does this mean?</h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• <strong>Low Risk:</strong> Score 0–6. Unlikely to have sickle cell trait/disease.</li>
                    <li>• <strong>Moderate Risk:</strong> Score 7–14. Some indicators present; testing recommended.</li>
                    <li>• <strong>High Risk:</strong> Score 15–24. Strong indicators; seek medical care promptly.</li>
                  </ul>
                </div>

                <p className="text-xs text-muted-foreground italic mb-6">
                  Disclaimer: This screening tool is for educational purposes only and does not replace professional medical advice, diagnosis, or treatment.
                </p>

                <div className="flex flex-wrap gap-3">
                  <Button onClick={handleRestart} variant="outline">Take Again</Button>
                  <Button asChild>
                    <a href="/genotype">Check Genotype Compatibility</a>
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Screening;
