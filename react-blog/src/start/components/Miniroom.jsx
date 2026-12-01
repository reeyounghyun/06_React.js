export default function Miniroom() {
  return (
    <section className="section" aria-labelledby="miniroom-title">
      <h2 id="miniroom-title" className="section-title">
        Miniroom
      </h2>
      <p className="sr-only">
        창문과 침대, 화분이 있는 작은 방에 캐릭터가 서 있는 그림이에요.
      </p>
      <div className="miniroom" aria-hidden="true">
        <div className="room">
          <div className="room-wall-left" />
          <div className="room-wall-right" />
          <div className="room-floor" />
          <div className="room-window" />
          <div className="room-bed" />
          <div className="room-plant" />
          <div className="room-char" />
        </div>
      </div>
    </section>
  );
}
