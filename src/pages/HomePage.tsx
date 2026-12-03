import { useState, type ComponentType } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  Check,
  Instagram,
  Play,
  Printer,
  Scale,
  Wrench,
  Youtube,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const VIDEO_ID = "TLKh-evOW5k";

type QuickAction = {
  title: string;
  description: string;
  to: string;
  icon: ComponentType<{ className?: string }>;
};

const quickActions: QuickAction[] = [
  {
    title: "Configurar impressora",
    description: "Drivers e vídeos por modelo",
    to: "/printers",
    icon: Printer,
  },
  {
    title: "Configurar balança",
    description: "Processos e ferramentas",
    to: "/scales",
    icon: Scale,
  },
  {
    title: "Buscar um utilitário",
    description: "Ferramentas para o dia a dia",
    to: "/utilities",
    icon: Wrench,
  },
  {
    title: "Resolver uma dúvida",
    description: "Tutoriais e erros recorrentes",
    to: "/faq",
    icon: BookOpen,
  },
];

const HomePage = () => {
  const [videoActive, setVideoActive] = useState(false);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
      <section className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/55 shadow-elegant">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-accent/5 blur-3xl" />

        <div className="relative grid gap-10 p-6 sm:p-9 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-12 lg:p-12">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Central de suporte Yooga
            </div>

            <h1 className="max-w-2xl text-4xl font-semibold leading-[1.06] tracking-[-0.045em] text-foreground sm:text-5xl xl:text-6xl">
              Sua operação não pode parar.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Drivers, configurações e respostas rápidas em um só lugar. Encontre o equipamento e siga o passo a passo.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 rounded-xl px-5 shadow-glow">
                <Link to="/printers">
                  Encontrar minha impressora
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-xl px-5">
                <Link to="/ai-chat">
                  <Bot className="h-4 w-4 text-primary" />
                  Perguntar ao Rogério
                </Link>
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              {["Conteúdo direto ao ponto", "Vídeos passo a passo", "Suporte para todas as marcas"].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-accent" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-background/55 p-3 backdrop-blur-sm sm:p-4">
            <div className="px-2 pb-3 pt-1">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Acesso rápido</p>
              <h2 className="mt-1.5 text-lg font-semibold">O que você precisa fazer?</h2>
            </div>
            <div className="space-y-1.5">
              {quickActions.map(({ title, description, to, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="group flex items-center gap-3 rounded-xl border border-transparent p-3 transition-colors hover:border-border hover:bg-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary/60 text-primary transition-colors group-hover:border-primary/25 group-hover:bg-primary/10">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-foreground">{title}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">{description}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-5xl pb-10 lg:mt-14">
        <div className="mb-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Comece por aqui</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Guia essencial de configuração</h2>
            <p className="mt-2 text-sm text-muted-foreground">O vídeo só carrega quando você decide assistir.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm" className="rounded-xl">
              <a href="https://www.youtube.com/@YoogaGestãoSuave" target="_blank" rel="noopener noreferrer">
                <Youtube className="h-4 w-4" />
                Nosso canal
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </Button>
            <Button asChild variant="outline" size="sm" className="rounded-xl">
              <a href="https://www.instagram.com/yoogatecnologia" target="_blank" rel="noopener noreferrer">
                <Instagram className="h-4 w-4" />
                Instagram
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </Button>
          </div>
        </div>

        <div className="group relative aspect-video overflow-hidden rounded-2xl border border-border bg-card shadow-elegant sm:rounded-[1.75rem]">
          {videoActive ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0&modestbranding=1`}
              title="Guia essencial de configuração Yooga"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setVideoActive(true)}
              className="relative block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Assistir ao guia essencial de configuração"
            >
              <img
                src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`}
                alt="Prévia do guia de configuração Yooga"
                width={1280}
                height={720}
                className="h-full w-full object-cover opacity-70 transition duration-300 group-hover:scale-[1.01] group-hover:opacity-85"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-background via-background/15 to-transparent" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-primary/40 bg-background/90 text-primary shadow-glow transition-transform duration-200 group-hover:scale-105 sm:h-20 sm:w-20">
                  <Play className="ml-1 h-7 w-7 fill-current" />
                </span>
              </span>
              <span className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-accent">Vídeo tutorial</span>
                <span className="mt-1 block text-lg font-semibold text-foreground sm:text-xl">Configuração oficial Yooga</span>
              </span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
