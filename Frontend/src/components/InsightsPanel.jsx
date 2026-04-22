import ClarificationCard from "./ClarificationCard.jsx";
import EmptyState from "./EmptyState.jsx";
import PortfolioCard from "./PortfolioCard.jsx";
import RebalanceCard from "./RebalanceCard.jsx";
import SimulationCard from "./SimulationCard.jsx";
import StockCard from "./StockCard.jsx";

export default function InsightsPanel({ latestInsight, onSend, loading }) {
  const renderInsight = () => {
    if (!latestInsight) return <EmptyState />;

    if (latestInsight.tool === "clarify" && latestInsight.clarification) {
      return (
        <ClarificationCard
          data={latestInsight.clarification}
          onSend={onSend}
          loading={loading}
        />
      );
    }

    if (latestInsight.tool === "portfolio" && latestInsight.portfolio) {
      return <PortfolioCard data={latestInsight.portfolio} />;
    }

    if (latestInsight.tool === "simulation" && latestInsight.simulation) {
      return <SimulationCard data={latestInsight.simulation} />;
    }

    if (latestInsight.tool === "stock" && latestInsight.stock) {
      return <StockCard data={latestInsight.stock} />;
    }

    if (latestInsight.tool === "rebalance" && latestInsight.rebalance) {
      return <RebalanceCard data={latestInsight.rebalance} />;
    }

    return <EmptyState title="No structured insight" />;
  };

  return (
    <aside className="panel flex h-full min-h-[620px] flex-col overflow-hidden">
      <header className="border-b border-app-border px-5 py-4">
        <p className="label">Insights</p>
        <h2 className="mt-1 text-lg font-semibold text-white">
          Latest financial output
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto p-4">{renderInsight()}</div>
    </aside>
  );
}
