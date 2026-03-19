import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import CONFIG from "./Constants";

const Nav = () => {
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      const nav = document.getElementById("navbar_top");
      if (!nav) return;
      if (window.scrollY > 70) {
        nav.classList.add("fixed-top");
      } else {
        nav.classList.remove("fixed-top");
        document.body.style.paddingTop = "0";
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav id="navbar_top" className="navbar navbar-expand-lg navbar-light">
      <div className="container">
        <Link href="/" passHref>
          <a className="navbar-brand-link">{CONFIG.NAV_HEADER}</a>
        </Link>

        <button
          className="navbar-toggler ml-auto"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#main_nav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="main_nav">
          <ul className="navbar-nav ms-auto">
            <li className={router.pathname.startsWith("/about") ? "nav-item active" : "nav-item"}>
              <Link href="/about">
                <a className="nav-link">Writing</a>
              </Link>
            </li>
            <li className={router.pathname === "/applications" ? "nav-item active" : "nav-item"}>
              <Link href="/applications">
                <a className="nav-link">Applications</a>
              </Link>
            </li>
            <li className="nav-item">
              <a
                className="nav-link nav-link-external"
                href="https://www.linkedin.com/in/pradhan-is"
                target="_blank"
                rel="noreferrer noopener"
              >
                LinkedIn ↗
              </a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
