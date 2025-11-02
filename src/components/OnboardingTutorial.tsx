import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X, ChevronRight } from "lucide-react";

interface TutorialStep {
  target: string;
  title: string;
  description: string;
  position: "top" | "bottom" | "left" | "right";
}

const tutorialSteps: TutorialStep[] = [
  {
    target: "add-product",
    title: "Partage tes trouvailles",
    description: "Clique ici pour ajouter des liens de produits depuis Taobao, CNFans, Pandabuy...",
    position: "bottom",
  },
  {
    target: "search",
    title: "Recherche",
    description: "Utilise la barre de recherche pour trouver des produits ou des utilisateurs",
    position: "bottom",
  },
  {
    target: "categories",
    title: "Explore par catégories",
    description: "Découvre les produits organisés par catégories",
    position: "bottom",
  },
  {
    target: "profile",
    title: "Ton profil",
    description: "Accède à ton profil pour voir tes produits et personnaliser ton compte",
    position: "top",
  },
];

export function OnboardingTutorial() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [targetPosition, setTargetPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    const hasSeenTutorial = localStorage.getItem("hasSeenTutorial");
    if (!hasSeenTutorial) {
      setTimeout(() => setIsVisible(true), 1000);
    }
  }, []);

  useEffect(() => {
    if (isVisible && currentStep < tutorialSteps.length) {
      const step = tutorialSteps[currentStep];
      const element = document.querySelector(`[data-tutorial="${step.target}"]`);
      if (element) {
        const rect = element.getBoundingClientRect();
        setTargetPosition({ top: rect.top, left: rect.left });
      }
    }
  }, [currentStep, isVisible]);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    localStorage.setItem("hasSeenTutorial", "true");
    setIsVisible(false);
  };

  if (!isVisible || currentStep >= tutorialSteps.length) return null;

  const step = tutorialSteps[currentStep];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] pointer-events-none">
        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
          onClick={handleClose}
        />

        {/* Tutorial Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="absolute pointer-events-auto"
          style={{
            top: step.position === "bottom" ? targetPosition.top + 80 : targetPosition.top - 200,
            left: "50%",
            transform: "translateX(-50%)",
            maxWidth: "90vw",
            width: "400px",
          }}
        >
          <div className="bg-card/95 backdrop-blur-xl border border-primary/20 rounded-xl p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={handleClose}
                className="h-8 w-8 -mr-2 -mt-2"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center justify-between mt-4">
              <div className="flex gap-1">
                {tutorialSteps.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === currentStep
                        ? "w-8 bg-primary"
                        : idx < currentStep
                        ? "w-2 bg-primary/50"
                        : "w-2 bg-muted"
                    }`}
                  />
                ))}
              </div>
              <Button onClick={handleNext} size="sm" className="gap-2">
                {currentStep < tutorialSteps.length - 1 ? "Suivant" : "Terminer"}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Spotlight on target element */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute pointer-events-none border-4 border-primary rounded-xl"
          style={{
            top: targetPosition.top - 8,
            left: targetPosition.left - 8,
            width: "calc(100% + 16px)",
            height: "calc(100% + 16px)",
            boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.5)",
          }}
        />
      </div>
    </AnimatePresence>
  );
}
