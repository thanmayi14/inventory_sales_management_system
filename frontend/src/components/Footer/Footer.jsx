import "./Footer.css";

function Footer() {
  return (
    <footer className="app-footer">
      <p>
        &copy; {new Date().getFullYear()} Inventory Sales Management System.
        All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;