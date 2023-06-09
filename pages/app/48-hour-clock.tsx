import React, { useEffect, useState } from "react";

const FortyEightHourClock = () => {
  const [time, setTime] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      let hours = now.getHours()*2;
      let minutes = now.getMinutes()*2;
      let seconds = now.getSeconds();

      // Split each second into half
      const halfSecond = Math.floor(now.getMilliseconds() / 500);
      seconds = (seconds * 2) + halfSecond;

      // Adjust hours and minutes if necessary
      if (seconds >= 60) {
        seconds -= 60;
        minutes++;
      }
      if (minutes >= 60) {
        minutes -= 60;
        hours++;
      }
      hours = hours % 48;

      const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      setTime(formattedTime);
    }, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <section id="about" className="about">

<div className="container" data-aos="fade-up">
  <div className="row gx-0">

    <div className="col-lg-6 d-flex flex-column justify-content-center" data-aos="fade-up" data-aos-delay="200">
      <h2>48 Hour Clock</h2>
      <div>{time}</div>
    </div>
    </div>
    </div>
    </section>
  );
};

export default FortyEightHourClock;