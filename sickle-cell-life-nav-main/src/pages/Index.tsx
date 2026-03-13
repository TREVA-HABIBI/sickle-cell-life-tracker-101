import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Activity, Heart, Users, FileText, Shield, BookOpen, Building2, ArrowRight, CheckCircle2, MessageCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import heroFamily from "@/assets/hero-family.jpg";
import doctorScreening from "@/assets/doctor-screening.jpg";
import hospitalPartner from "@/assets/hospital-partner.jpg";

const features = [
  { icon: Activity, title: "Risk Screening", desc: "Answer guided questions to assess your sickle cell risk level based on symptoms and family history." },
  { icon: Heart, title: "Genotype Calculator", desc: "Understand genotype compatibility and the probability of sickle cell disease in children." },
  { icon: Users, title: "Hospital Referrals", desc: "Get matched with partner hospitals and track your referral from request to consultation." },
  { icon: FileText, title: "Download Reports", desc: "Generate and download PDF reports of your screening results to share with your doctor." },
  { icon: MessageCircle, title: "Community Support", desc: "Share your story anonymously, connect with others, and find strength in a supportive community." },
  { icon: Shield, title: "Secure & Private", desc: "Your health data is encrypted and only accessible to you and your authorized care providers." },
  { icon: BookOpen, title: "Educational Resources", desc: "Access articles, guides, and counseling advice about sickle cell disease and prevention." },
];

const stats = [
  { value: "300M+", label: "People carry sickle cell trait worldwide" },
  { value: "5 min", label: "Average time to complete screening" },
  { value: "100%", label: "Free to use for patients" },
  { value: "24/7", label: "Access to resources & community" },
];

const steps = [
  { num: "01", title: "Take the Screening", desc: "Answer a few simple questions about your health history and symptoms." },
  { num: "02", title: "Get Your Results", desc: "Receive an instant risk assessment with a downloadable PDF report." },
  { num: "03", title: "Connect with Care", desc: "Get referred to a partner hospital for counseling and follow-up testing." },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "var(--hero-gradient)" }}>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="container mx-auto px-4 py-20 md:py-28 relative">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="flex-1 max-w-xl"
            >
              <span className="inline-block px-3 py-1 rounded-full bg-primary-foreground/15 text-primary-foreground text-xs font-medium mb-6">
                Free Screening Tool
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight mb-6">
                Know Your Risk. Protect Your Future.
              </h1>
              <p className="text-lg text-primary-foreground/80 mb-8">
                The Sickle Cell Life Tracker helps you screen for sickle cell risk, understand genotype compatibility, and connect with hospitals for counseling — all in one place.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="hero" size="lg" asChild>
                  <Link to="/screening">Start Free Screening</Link>
                </Button>
                <Button variant="hero-outline" size="lg" asChild>
                  <Link to="/genotype">Check Genotype</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="flex-1 max-w-lg hidden lg:block"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-primary-foreground/10 rounded-3xl blur-2xl" />
                <img
                  src={heroFamily}
                  alt="Family receiving healthcare support at a modern clinic"
                  className="relative rounded-2xl shadow-2xl w-full object-cover aspect-[4/3]"
                  loading="eager"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative -mt-8 z-10">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-card rounded-2xl border shadow-lg grid grid-cols-2 md:grid-cols-4 divide-x divide-border"
          >
            {stats.map((stat, i) => (
              <div key={i} className="p-6 md:p-8 text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary mb-1">{stat.value}</div>
                <div className="text-xs md:text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">Features</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">Comprehensive tools for sickle cell awareness, screening, and care coordination.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="bg-card rounded-xl p-6 border shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)] hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-sans text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 md:py-28 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex-1"
            >
              <img
                src={doctorScreening}
                alt="Healthcare professional conducting sickle cell screening"
                className="rounded-2xl shadow-xl w-full max-w-md mx-auto object-cover aspect-square"
                loading="lazy"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex-1"
            >
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">How It Works</span>
              <h2 className="text-3xl md:text-4xl font-bold mb-8">Three Simple Steps to Better Health</h2>
              <div className="space-y-8">
                {steps.map((step, i) => (
                  <div key={i} className="flex gap-5">
                    <div className="shrink-0 w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                      {step.num}
                    </div>
                    <div>
                      <h3 className="font-sans font-semibold text-lg mb-1">{step.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Button size="lg" className="mt-8" asChild>
                <Link to="/screening">
                  Get Started <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why It Matters */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <span className="inline-block px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium mb-4">Why It Matters</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Sickle Cell Affects Millions</h2>
            <p className="text-muted-foreground">
              Sickle cell disease is one of the most common inherited blood disorders in Africa. Early screening and awareness can save lives and prevent complications.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              "1 in 4 West Africans carry the sickle cell trait",
              "Most carriers don't know their genotype status",
              "Early detection enables better family planning",
              "Partner counseling reduces disease transmission",
              "Children with SCD need early intervention for survival",
              "Free screening removes financial barriers to awareness",
            ].map((item, i) => (
              <motion.div
                key={i}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <p className="text-foreground">{item}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20" style={{ background: "var(--hero-gradient)" }}>
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-primary-foreground">Take the First Step Today</h2>
            <p className="text-primary-foreground/80 mb-8 max-w-md mx-auto">
              Our free screening tool takes just 5 minutes. Understand your risk and get connected to care.
            </p>
            <Button variant="hero" size="lg" asChild>
              <Link to="/screening">Start Screening Now</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Hospital Partner CTA */}
      <section className="py-20 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative rounded-2xl overflow-hidden shadow-xl"
          >
            <img
              src={hospitalPartner}
              alt="Modern healthcare facility exterior"
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/40" />
            <div className="relative flex flex-col md:flex-row items-center gap-8 p-8 md:p-12 lg:p-16">
              <div className="w-16 h-16 rounded-2xl bg-primary/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                <Building2 className="w-8 h-8 text-primary-foreground" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl md:text-3xl font-bold mb-2 text-primary-foreground">Are You a Hospital or Clinic?</h2>
                <p className="text-primary-foreground/80 max-w-lg">
                  Partner with SCLT to receive patient referrals, provide sickle cell counseling, and make a difference in your community. Registration is free.
                </p>
              </div>
              <Button variant="hero" size="lg" asChild className="shrink-0">
                <Link to="/hospital-register">Register as Partner</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
