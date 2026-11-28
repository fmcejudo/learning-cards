import "./PlaceholderPage.css";

type PlaceholderPageProps = {
  title: string;
  message?: string;
};

export function PlaceholderPage({
  title,
  message = "This page is coming soon.",
}: PlaceholderPageProps) {
  return (
    <div className="placeholder-page">
      <h1>{title}</h1>
      <p>{message}</p>
    </div>
  );
}
