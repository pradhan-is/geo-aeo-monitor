import React from "react";
import styles from "./item.module.css";
export default function item({ data, index }) {
  const { title, description, content, location, timeline, company } = data;
  return (
    <div className={styles["container-item"]}>
      <div className={styles["container-content-item"]}>
        <div className={styles["container-content-header"]}>
          <span className={ `${styles["container-content-header-time"]} ${styles['container-roadmap-items']}`}>
            {title}
          </span>
          <div>{company}</div>
          <div>
            <i className="bi bi-geo-alt-fill"></i>
            <span className={styles["timeline-loc"]}>{location}</span> | 
            <span className={styles["timeline-tl"]}>{timeline}</span>
          </div>
          <span className={styles["container-content-header-title"]}>{description}</span>
        </div>
        <ul className={styles["container-content-list"]}>
          {content.map((item, index) => (
            <li key={item.title} className={styles["li-outside"]}>
              {item.title}
              <ul>
                {item.subtitles.map((item, index) => (
                  <span className={styles["contcont"]} key={item}>
                    🞄&nbsp;
                    <li className={styles["li-inside"]}>{item}</li>
                  </span>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}