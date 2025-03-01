import React from "react";
import items from "./content";
import Item from "./item";
export default function index() {
  return (
    <section id="experience" className="values">
      <div className="container" data-aos="fade-up">
        <div className="row gx-0">
          <header className="section-header">
            <p>Experience</p>
            {/* <h2>Work</h2> */}
          </header>
          <div className="container-timeline">
            {items.map((item, index) => (
              <Item data={item} key={item.title} index={index}/>
            ))}
          </div>
          <style jsx>{`
            .container-timeline {
              width: 100%;
              height: 100%;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              counter-reset: contador;
              margin: 3rem auto;
              padding-left: 1.5rem;
              padding-right: 1.5rem;
              margin-bottom: 8rem;
            }
          `}</style>
        </div>
      </div>
    </section>
  );
}