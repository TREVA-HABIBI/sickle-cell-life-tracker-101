import { useEffect, useState } from "react";
import { BookOpen, HeartPulse, Baby, Stethoscope, Shield, Brain } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const iconMap: Record<string, any> = { BookOpen, HeartPulse, Baby, Stethoscope, Shield, Brain };

const fallbackArticles = [
  { icon: "HeartPulse", title: "What is Sickle Cell Disease?", summary: "Sickle cell disease (SCD) is a group of inherited blood disorders affecting hemoglobin. Red blood cells become rigid and sickle-shaped, causing pain, anemia, and organ damage.", category: "sickle-cell" },
  { icon: "Baby", title: "Understanding Genotypes", summary: "Your genotype is inherited from both parents. Common genotypes include AA, AS, SS, AC, and SC. Knowing your genotype helps you make informed family planning decisions.", category: "genotype" },
  { icon: "BookOpen", title: "Sickle Cell Trait vs. Disease", summary: "Having sickle cell trait (AS) means you carry one copy of the sickle gene. If both partners carry the trait (AS × AS), there's a 25% chance of a child having sickle cell disease (SS).", category: "general" },
  { icon: "Stethoscope", title: "When to Seek Genetic Counseling", summary: "Genetic counseling is recommended if you or your partner carry a sickle cell trait, have a family history of SCD, or are planning a family.", category: "counseling" },
];

const Resources = () => {
  const [articles, setArticles] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    supabase.from("articles").select("*").eq("is_published", true).order("created_at", { ascending: false })
      .then(({ data }) => {
        setArticles(data && data.length > 0 ? data : fallbackArticles);
        setLoaded(true);
      });
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">Educational Resources</h1>
            <p className="text-muted-foreground">Learn about sickle cell disease, genotypes, and how to protect your family.</p>
          </div>
          <div className="space-y-6">
            {articles.map((a, i) => {
              const IconComp = iconMap[a.icon] || BookOpen;
              return (
                <article key={a.id || i} className="bg-card rounded-xl border p-6 shadow-[var(--card-shadow)]">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <IconComp className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="font-sans text-lg font-semibold mb-2">{a.title}</h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">{a.summary}</p>
                      {a.content && (
                        <p className="text-sm text-muted-foreground leading-relaxed mt-3">{a.content}</p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Resources;
