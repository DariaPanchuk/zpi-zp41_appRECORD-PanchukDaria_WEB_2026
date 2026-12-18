function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="text-center text-muted py-3 border-top bg-white mt-auto">
      <small>Keeper © {year}</small>
    </footer>
  );
}

export default Footer;
