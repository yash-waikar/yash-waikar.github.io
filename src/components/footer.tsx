const REPO = "https://github.com/yash-waikar/yash-waikar.github.io";

export function Footer() {
  return (
    <footer className="container px-4 py-8 md:px-6">
      <div className="flex flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
        <span>©Yash Waikar {new Date().getFullYear()}. All Rights Reserved</span>
        <span>
          Built with React, TypeScript & Tailwind CSS ·{" "}
          <a
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Source code
          </a>
        </span>
      </div>
    </footer>
  );
}
