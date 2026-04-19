import { useEffect, useMemo, useState } from "react";

type AnimatedHeadingProps = {
  text: string;
  className?: string;
  initialDelay?: number;
  charDelay?: number;
  duration?: number;
};

export default function AnimatedHeading({
  text,
  className = "",
  initialDelay = 200,
  charDelay = 30,
  duration = 500,
}: AnimatedHeadingProps) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setActive(true), initialDelay);
    return () => window.clearTimeout(timer);
  }, [initialDelay]);

  const lines = useMemo(() => text.split("\n"), [text]);

  return (
    <h1 className={className} style={{ letterSpacing: "-0.04em" }}>
      {lines.map((line, lineIndex) => {
        const lineLength = line.length;

        return (
          <span key={`line-${lineIndex}`} className="block whitespace-nowrap">
            {line.split("").map((char, charIndex) => {
              const delay =
                lineIndex * lineLength * charDelay + charIndex * charDelay;

              return (
                <span
                  key={`line-${lineIndex}-char-${charIndex}`}
                  className="inline-block"
                  style={{
                    opacity: active ? 1 : 0,
                    transform: active ? "translateX(0)" : "translateX(-18px)",
                    transitionProperty: "opacity, transform",
                    transitionDuration: `${duration}ms`,
                    transitionDelay: `${delay}ms`,
                  }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              );
            })}
          </span>
        );
      })}
    </h1>
  );
}
