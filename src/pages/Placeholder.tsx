const Placeholder = ({ title = "Coming soon" }: { title?: string }) => (
  <div className="flex items-center justify-center h-64">
    <p className="text-text-token-disabled text-body">{title}</p>
  </div>
);

export default Placeholder;
