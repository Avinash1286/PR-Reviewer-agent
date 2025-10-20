"use client"
import { useState, useEffect } from 'react';
import { Sparkles, GitPullRequest, MessageSquare, Workflow, TrendingUp, Zap, Github, ArrowRight, CheckCircle2 } from 'lucide-react';

const GITHUB_APP_NAME = "codewise-ai-reviewer";
const GITHUB_APP_URL = `https://github.com/apps/${GITHUB_APP_NAME}/installations/new`;

export default function Home() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    setIsVisible(true);
    
    const handleMouseMove = (e:any) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: GitPullRequest,
      title: "Automated PR Review",
      description: "Instant, intelligent code reviews triggered automatically when PRs are opened, synchronized, or reopened",
      gradient: "from-blue-500 to-cyan-500",
      highlight: "Zero configuration required"
    },
    {
      icon: MessageSquare,
      title: "Interactive Q&A",
      description: "Ask the AI questions directly in your PR by mentioning @ai-reviewer—get instant, context-aware answers",
      gradient: "from-purple-500 to-pink-500",
      highlight: "Conversational intelligence"
    },
    {
      icon: Workflow,
      title: "Multi-Agent Analysis",
      description: "Sophisticated agentic workflow with multiple specialized AI agents working together for deep, comprehensive reviews",
      gradient: "from-orange-500 to-red-500",
      highlight: "Enterprise-grade quality"
    },
    {
      icon: TrendingUp,
      title: "Incremental Reviews",
      description: "Smart stateful tracking that reviews only new changes since the last comment—efficient and cost-effective",
      gradient: "from-green-500 to-emerald-500",
      highlight: "Save time & costs"
    }
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900">
      {/* Animated background gradient */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle 1000px at ${mousePosition.x}px ${mousePosition.y}px, rgba(99, 102, 241, 0.2), transparent)`
        }}
      />
      
      {/* Animated grid */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />
      
      {/* Floating gradient orbs */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '2s' }} />

      <div className={`relative flex min-h-screen flex-col items-center justify-center px-6 py-16 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        
        <div className="max-w-7xl w-full space-y-20">
          
          {/* Hero Section */}
          <div className="text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-semibold text-indigo-300">Next-Gen AI Code Review</span>
            </div>

            <div className="space-y-6">
              <h1 className="text-7xl md:text-8xl font-black leading-tight">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 animate-gradient">
                  AI PR Reviewer
                </span>
              </h1>
              <p className="text-2xl md:text-3xl text-gray-300 max-w-3xl mx-auto font-light leading-relaxed">
                Agentic code review that thinks, learns, and evolves with your codebase
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <a
                href={GITHUB_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative inline-flex items-center gap-3 px-8 py-4 font-bold text-lg text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl hover:from-indigo-500 hover:to-purple-500 transition-all duration-300 hover:scale-105 shadow-2xl shadow-indigo-500/25 hover:shadow-indigo-500/40"
              >
                <Github className="w-6 h-6" />
                Install GitHub App
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
              <div className="flex items-center gap-2 text-gray-400 text-sm">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span>60-second setup • Free for open source</span>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const isActive = activeFeature === index;
              
              return (
                <div
                  key={index}
                  className={`group relative p-8 rounded-3xl backdrop-blur-sm transition-all duration-500 cursor-pointer ${
                    isActive 
                      ? 'bg-white/10 border-2 border-white/30 scale-[1.02]' 
                      : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                  onMouseEnter={() => setActiveFeature(index)}
                >
                  {/* Gradient glow effect */}
                  <div className={`absolute inset-0 rounded-3xl bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-500`} />
                  
                  <div className="relative space-y-4">
                    <div className="flex items-start justify-between">
                      <div className={`p-3 rounded-2xl bg-gradient-to-br ${feature.gradient} shadow-lg`}>
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 uppercase tracking-wider">
                        {feature.highlight}
                      </span>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-400 group-hover:to-purple-400 transition-all">
                        {feature.title}
                      </h3>
                      <p className="text-gray-400 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>

                  {/* Active indicator */}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-b-3xl" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Benefits Section */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 rounded-3xl blur-3xl" />
            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 p-8 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-green-500/20">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h4 className="font-bold text-white mb-1">Catch Issues Early</h4>
                  <p className="text-sm text-gray-400">Multi-agent analysis spots bugs before they reach production</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-blue-500/20">
                  <CheckCircle2 className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h4 className="font-bold text-white mb-1">Reduce Review Time</h4>
                  <p className="text-sm text-gray-400">Automated reviews free your team to focus on complex logic</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-purple-500/20">
                  <CheckCircle2 className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h4 className="font-bold text-white mb-1">Learn & Improve</h4>
                  <p className="text-sm text-gray-400">Get instant feedback and best practice suggestions</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <style jsx>{`
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          background-size: 200% auto;
          animation: gradient 4s ease infinite;
        }
      `}</style>
    </main>
  );
}