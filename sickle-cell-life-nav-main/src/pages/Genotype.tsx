import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Heart, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const genotypes = ["AA", "AS", "SS", "AC", "SC", "CC"];

interface Result {
  outcomes: { genotype: string; probability: string }[];
  scdRisk: string;
  recommendation: string;
  riskColor: string;
}

function calculateCompatibility(g1: string, g2: string): Result {
  const alleles1 = g1.split("");
  const alleles2 = g2.split("");

  const combos: string[] = [];
  for (const a of alleles1) {
    for (const b of alleles2) {
      combos.push([a, b].sort().join(""));
    }
  }

  const counts: Record<string, number> = {};
  combos.forEach((c) => { counts[c] = (counts[c] || 0) + 1; });

  const outcomes = Object.entries(counts).map(([genotype, count]) => ({
    genotype,
    probability: `${(count / combos.length) * 100}%`,
  }));

  const scdGenotypes = ["SS", "SC"];
  const scdCount = combos.filter((c) => scdGenotypes.includes(c)).length;
  const scdPercent = (scdCount / combos.length) * 100;

  let scdRisk: string;
  let recommendation: string;
  let riskColor: string;

  if (scdPercent === 0) {
    scdRisk = "No Risk";
    recommendation = "This combination poses no risk of sickle cell disease in children. No genetic counseling is required for sickle cell, but general health screenings are always recommended.";
    riskColor = "text-success";
  } else if (scdPercent <= 25) {
    scdRisk = `${scdPercent}% Risk`;
    recommendation = "There is a chance of sickle cell disease in children. Genetic counseling is recommended to understand options and plan accordingly.";
    riskColor = "text-warning";
  } else {
    scdRisk = `${scdPercent}% Risk`;
    recommendation = "There is a significant risk of sickle cell disease in children. Genetic counseling is strongly recommended before planning a family.";
    riskColor = "text-destructive";
  }

  return { outcomes, scdRisk, recommendation, riskColor };
}

const Genotype = () => {
  const [myGenotype, setMyGenotype] = useState("");
  const [partnerGenotype, setPartnerGenotype] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const handleCalculate = () => {
    if (myGenotype && partnerGenotype) {
      setResult(calculateCompatibility(myGenotype, partnerGenotype));
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">Genotype Compatibility Calculator</h1>
            <p className="text-muted-foreground">Understand the probability of sickle cell disease in your children based on both partners' genotypes.</p>
          </div>

          <div className="bg-card rounded-xl border p-6 md:p-8 shadow-[var(--card-shadow)]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">Your Genotype</label>
                <div className="grid grid-cols-3 gap-2">
                  {genotypes.map((g) => (
                    <button
                      key={g}
                      onClick={() => setMyGenotype(g)}
                      className={`p-3 rounded-lg border text-sm font-semibold transition-all ${
                        myGenotype === g
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Partner's Genotype</label>
                <div className="grid grid-cols-3 gap-2">
                  {genotypes.map((g) => (
                    <button
                      key={g}
                      onClick={() => setPartnerGenotype(g)}
                      className={`p-3 rounded-lg border text-sm font-semibold transition-all ${
                        partnerGenotype === g
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-border hover:border-accent/30"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handleCalculate}
              disabled={!myGenotype || !partnerGenotype}
            >
              <Heart className="w-4 h-4 mr-2" /> Calculate Compatibility
            </Button>
          </div>

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 bg-card rounded-xl border p-6 md:p-8 shadow-[var(--card-shadow)]"
            >
              <h2 className="font-sans text-lg font-semibold mb-4">
                Results for {myGenotype} × {partnerGenotype}
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {result.outcomes.map((o) => (
                  <div key={o.genotype} className="bg-muted rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold">{o.genotype}</p>
                    <p className="text-sm text-muted-foreground">{o.probability}</p>
                  </div>
                ))}
              </div>

              <div className={`flex items-start gap-3 p-4 rounded-lg ${
                result.riskColor === "text-success" ? "bg-success/10" :
                result.riskColor === "text-warning" ? "bg-warning/10" : "bg-destructive/10"
              } mb-4`}>
                {result.riskColor === "text-success" ? (
                  <CheckCircle2 className={`w-5 h-5 mt-0.5 ${result.riskColor}`} />
                ) : (
                  <AlertTriangle className={`w-5 h-5 mt-0.5 ${result.riskColor}`} />
                )}
                <div>
                  <p className={`font-semibold ${result.riskColor}`}>SCD Risk: {result.scdRisk}</p>
                  <p className="text-sm text-muted-foreground mt-1">{result.recommendation}</p>
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 bg-info/10 rounded-lg">
                <Info className="w-4 h-4 mt-0.5 text-info" />
                <p className="text-xs text-muted-foreground">
                  This calculator provides genetic probability estimates. Actual outcomes may vary. Consult a genetic counselor for personalized advice.
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Genotype;
