import React, { useEffect, useState } from "react";
import ReactPlayer from "react-player";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Radio, WifiOff } from "lucide-react";
import { Article } from "../types";
import apiService from "../services/apiService";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { NotFound } from "./NotFound";

export const LivePage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [streams, setStreams] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [playerFailed, setPlayerFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiService.fetchArticles("live").then((items) => {
      if (!active) return;
      setStreams(items);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setPlayerFailed(false);
  }, [id]);

  if (loading) return <LoadingSkeleton />;

  const live = id ? streams.find((item) => item.id === id) : streams[0];
  if (!live) return <NotFound />;

  const liveUrl = live.videoUrl || "";
  const streamList = streams.filter((item) => item.id !== live.id);

  return (
    <div className="min-h-screen bg-[#070b14] text-white">
      <header className="border-b border-white/10 bg-[#0b0f19]/95 backdrop-blur">
        <div className="mx-auto flex max-w-screen-xl items-center justify-between px-4 py-4 md:px-6">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-300 transition-colors hover:text-white"
          >
            <ArrowLeft size={18} />
            მთავარ გვერდზე
          </button>
          <div className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-black uppercase tracking-wider text-red-300">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            Live
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-screen-xl px-4 py-8 md:px-6 md:py-12">
        <div className="mb-6">
          <div className="mb-3 inline-flex items-center gap-2 text-sm font-bold text-red-300">
            <Radio size={17} />
            პირდაპირი ეთერი
          </div>
          <h1 className="max-w-4xl text-3xl font-black leading-tight md:text-5xl">
            {live.title}
          </h1>
        </div>

        <section className="overflow-hidden rounded-xl border border-white/10 bg-black shadow-2xl">
          <div className="relative aspect-video">
            {liveUrl && !playerFailed ? (
              <ReactPlayer
                src={liveUrl}
                playing
                controls
                width="100%"
                height="100%"
                onError={() => setPlayerFailed(true)}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 bg-gray-950 p-8 text-center">
                <WifiOff size={42} className="text-red-400" />
                <div>
                  <h2 className="text-xl font-black">პლეერი ვერ ჩაიტვირთა</h2>
                  <p className="mt-2 max-w-md text-sm leading-6 text-gray-400">
                    ზოგიერთ live წყაროს iframe/embed შეზღუდვა აქვს. გახსენით პირდაპირ ახალ ფანჯარაში.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {liveUrl && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-news-accent px-5 py-3 text-sm font-black text-white transition-colors hover:bg-red-700"
            >
              <ExternalLink size={17} />
              Open Live in New Window
            </a>
            <span className="text-xs text-gray-500">
              თუ ვიდეო არ ჩაირთო გვერდზე, ეს ღილაკი გახსნის პირდაპირ წყაროს.
            </span>
          </div>
        )}

        {streamList.length > 0 && (
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {streamList.map((stream) => (
              <button
                key={stream.id}
                onClick={() => navigate(`/live/${stream.id}`)}
                className="rounded-lg border border-white/10 bg-white/5 p-4 text-left transition-colors hover:border-red-400/50 hover:bg-white/10"
              >
                <div className="mb-2 text-xs font-black uppercase tracking-wider text-red-300">Live</div>
                <div className="line-clamp-2 font-bold text-white">{stream.title}</div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
