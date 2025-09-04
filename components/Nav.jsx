import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import CONFIG from "./Constants";
import Logo from './Logo';

const Nav = () => {
  const router = useRouter();

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  });

  const handleScroll = () => {
    if (window.scrollY > 70) {
      document.getElementById("navbar_top").classList.add("fixed-top");
      // add padding top to show content behind navbar
      const navbar_height = document.querySelector(".navbar").offsetHeight;
      // document.body.style.paddingTop = navbar_height + "px";
    } else {
      document.getElementById("navbar_top").classList.remove("fixed-top");
      // remove padding top from body
      document.body.style.paddingTop = "0";
    }
  };

  useEffect(() => {
    document.addEventListener("DOMContentLoaded", function () {
      window.addEventListener("scroll", function () {});
    });
  });

  return (
    <div>
      <nav id="navbar_top" className="navbar navbar-expand-lg navbar-light">
        <div className="container">
          <Link className="navbar-brand" href={'/'} passHref key={0}>
            <a className="navbar-brand-link">{CONFIG.NAV_HEADER}</a>
            {/* <Logo/> */}
          </Link>

          <button
            className="navbar-toggler ml-auto hidden-sm-up float-xs-right"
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
              {" "}
              {/* add className for right float: ms-auto */}
              {/* <li
                className={
                  router.pathname == "/" ? "nav-item active" : "nav-item"
                }
              >
                <Link href="/">
                  <a className="nav-link">{CONFIG.STATIC_CONTENT["en"].HOME}</a>
                </Link>
              </li> */}

              {/* <li
                className={
                  router.pathname == "/services" ? "nav-item active" : "nav-item"
                }
              >
                <Link href="/services">
                  <a className="nav-link">{CONFIG.STATIC_CONTENT["en"].SERVICES}</a>
                </Link>
              </li> */}

              <li
                className={
                  router.pathname == "/architecture" ? "nav-item active" : "nav-item"
                }
              >
                <Link href="/architecture">
                  <a className="nav-link">{CONFIG.STATIC_CONTENT["en"].ARCHITECTURE}</a>
                </Link>
              </li>

              <li
                className={
                  router.pathname == "/framework" ? "nav-item active" : "nav-item"
                }
              >
                <Link href="/framework">
                  <a className="nav-link">{CONFIG.STATIC_CONTENT["en"].FRAMEWORKS}</a>
                </Link>
              </li>

              <li
                className={
                  router.pathname == "/technology" ? "nav-item active" : "nav-item"
                }
              >
                <Link href="/technology">
                  <a className="nav-link">{CONFIG.STATIC_CONTENT["en"].TECHNOLOGY}</a>
                </Link>
              </li>

              <li
                className={
                  router.pathname == "/trend" ? "nav-item active" : "nav-item"
                }
              >
                <Link href="/trend">
                  <a className="nav-link">{CONFIG.STATIC_CONTENT["en"].TREMDS}</a>
                </Link>
              </li>

              <li
                className={
                  router.pathname == "/poc" ? "nav-item active" : "nav-item"
                }
              >
                <Link href="/poc">
                  <a className="nav-link">{CONFIG.STATIC_CONTENT["en"].POC}</a>
                </Link>
              </li>

              {/* <li
                className={
                  router.pathname == "/blog" ? "nav-item active" : "nav-item"
                }
              >
                <Link href="/blog">
                  <a className="nav-link">{CONFIG.STATIC_CONTENT["en"].WHITE_PAPERS}</a>
                </Link>
              </li> */}

              <li
                className={
                  router.pathname == "/about" ? "nav-item active" : "nav-item"
                }
              >
                <Link href="/about">
                  <a className="nav-link">{CONFIG.STATIC_CONTENT["en"].ABOUT_ME}</a>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Nav;
