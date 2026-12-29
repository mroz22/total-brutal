import Post from "../../interfaces/post";
import MoreStories from "../more-stories";

import { MouseEvent, useEffect, useRef, useState } from "react";

// Adresa se vypisuje na webu i kopíruje do schránky z této jediné konstanty.
export const BTC_ADDRESS = "bc1q2u0jn4hazg0sny3x5sclh05ehyrmjz43cmtnhf";

type Props = {
  allPosts: Post[];
};

function copyWithFallback(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    if (ok) {
      resolve();
    } else {
      reject(new Error("copy failed"));
    }
  });
}

export const Intro = ({ allPosts }: Props) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copyBtc = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    copyWithFallback(BTC_ADDRESS)
      .then(() => {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
      })
      .catch((err) => {
        console.error("Failed to copy BTC address:", err);
      });
  };

  return (
    <main className="container">
      <h1 className="logo">
        <img
          className="ascii"
          src="/assets/logo.svg"
          alt="T0TALBRUTAL"
          width={665}
          height={94}
        />
      </h1>
      <div className="side">
        <div className="contacts">
          <p>
            <a href="mailto:studio@totalbrutal.cz" className="email-link">
              studio@totalbrutal.cz
            </a>
          </p>
          <p>
            <a href="tel:+420721761947" className="phone-link">
              +420 721 761 947
            </a>
          </p>
          <p>
            <a
              href="https://www.instagram.com/t0talbrutal/?utm_source=ig_web_button_share_sheet"
              className="instagram-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              @t0talbrutal
            </a>
          </p>
        </div>
        <div className="billing">
          <p>
            <a
              href="#"
              id="copy-btc"
              onClick={copyBtc}
              style={{ position: "relative" }}
            >
              BTC: {BTC_ADDRESS}
              {copied && (
                <span
                  className="tooltip"
                  role="status"
                  style={{ opacity: 1 }}
                >
                  Copied!
                </span>
              )}
            </a>
          </p>
        </div>
      </div>
      <div className="main">
        <div className="landing-image">
          {allPosts.length > 0 && <MoreStories posts={allPosts} />}
        </div>
      </div>
    </main>
  );
};
