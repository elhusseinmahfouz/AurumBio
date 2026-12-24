export default function Metrics() {
  return (
    <div className="metrics">
      <div>
        <b>05</b>
        <span>Protein sequences</span>
      </div>
      <div>
        <b>02 + 03</b>
        <span>Bacteria + Archaea</span>
      </div>
      <div>
        <b id="metricConserved">80</b>
        <span>Identical MSA columns</span>
      </div>
      <div>
        <b>05</b>
        <span>Predicted 3D models</span>
      </div>
    </div>
  );
}
