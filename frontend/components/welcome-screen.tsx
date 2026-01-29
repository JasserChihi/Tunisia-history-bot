"use client"

import { Landmark, BookOpen, Map, Users, Sparkles, ArrowRight } from "lucide-react"

interface WelcomeScreenProps {
  onQuestionClick: (question: string) => void
}

const suggestedQuestions = [
  {
    icon: Landmark,
    question: "Quelle est l'histoire de Carthage ?",
    description: "Fondation et empire punique",
    gradient: "from-primary to-blue-600",
  },
  {
    icon: BookOpen,
    question: "Qui était Hannibal Barca ?",
    description: "Le célèbre général carthaginois",
    gradient: "from-gold to-amber-600",
  },
  {
    icon: Map,
    question: "Comment la Tunisie a obtenu son indépendance ?",
    description: "La lutte pour la liberté",
    gradient: "from-terracotta to-red-600",
  },
  {
    icon: Users,
    question: "Quelles civilisations ont marqué la Tunisie ?",
    description: "Berbères, Romains, Arabes...",
    gradient: "from-emerald-500 to-teal-600",
  },
]

export function WelcomeScreen({ onQuestionClick }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-48 h-48 bg-primary/5 rounded-full blur-3xl animate-float" />
        <div
          className="absolute bottom-1/4 -right-20 w-64 h-64 bg-gold/5 rounded-full blur-3xl animate-float"
          style={{ animationDelay: "1s" }}
        />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-primary/5 rounded-full animate-mosaic opacity-30" />
      </div>

      <div className="relative mb-5 animate-slide-up">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-gold rounded-2xl blur-xl opacity-30 animate-pulse-glow" />
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-primary via-primary to-gold flex items-center justify-center shadow-xl">
          <Landmark className="w-8 h-8 text-primary-foreground animate-float" />
        </div>
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-gold rounded-full flex items-center justify-center shadow-lg">
          <Sparkles className="w-2.5 h-2.5 text-gold-foreground" />
        </div>
      </div>

      <h2
        className="text-2xl md:text-3xl font-bold mb-2 text-balance animate-slide-up"
        style={{ animationDelay: "0.1s" }}
      >
        <span className="bg-gradient-to-r from-foreground via-primary to-gold bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">
          Explorez l'Histoire de la Tunisie
        </span>
      </h2>

      <p
        className="text-muted-foreground mb-6 max-w-md text-balance text-sm md:text-base animate-slide-up"
        style={{ animationDelay: "0.2s" }}
      >
        De la grandeur de <span className="text-primary font-semibold">Carthage</span> à l'indépendance moderne,
        découvrez <span className="text-gold font-semibold">3000 ans</span> d'histoire fascinante.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
        {suggestedQuestions.map((item, index) => (
          <button
            key={index}
            onClick={() => onQuestionClick(item.question)}
            className="group relative p-3 rounded-xl text-left transition-all duration-300 hover:scale-[1.02] animate-slide-up overflow-hidden"
            style={{ animationDelay: `${0.3 + index * 0.1}s` }}
          >
            <div className="absolute inset-0 bg-card border border-border rounded-xl transition-all duration-300 group-hover:border-primary/30" />
            <div
              className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-xl`}
            />

            <div className="relative flex items-start gap-3">
              <div
                className={`shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br ${item.gradient} flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow`}
              >
                <item.icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="block font-medium text-sm text-foreground mb-0.5 text-wrap break-words group-hover:text-primary transition-colors">
                  {item.question}
                </span>
                <span className="text-xs text-muted-foreground">{item.description}</span>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
            </div>
          </button>
        ))}
      </div>

      <div
        className="mt-6 flex flex-col items-center gap-1.5 text-muted-foreground animate-slide-up"
        style={{ animationDelay: "0.7s" }}
      >
        <span className="text-xs uppercase tracking-wider">Propulsé par l'IA</span>
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-1 h-1 rounded-full bg-primary animate-typing"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
