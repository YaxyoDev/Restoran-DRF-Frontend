import { useCallback, useEffect, useState } from 'react';
import { cardsApi } from '../api/endpoints';
import { formatPrice } from '../utils/format';

export default function CardsWalletPage() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  const [saving, setSaving] = useState(false);

  const [topupCard, setTopupCard] = useState(null);
  const [topupAmount, setTopupAmount] = useState('');

  const loadCards = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await cardsApi.list();
      setCards(res?.results || []);
    } catch (err) {
      setError(err.message || 'Failed to load cards');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  const handleAddCard = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await cardsApi.create({
        number: cardNumber.replace(/\s+/g, ''),
        balance: Number(initialBalance || 0),
      });
      setAddOpen(false);
      setCardNumber('');
      setInitialBalance('');
      await loadCards();
    } catch (err) {
      setError(err.message || 'Could not add card');
    } finally {
      setSaving(false);
    }
  };

  const handleTopup = async (e) => {
    e.preventDefault();
    if (!topupCard) return;
    setSaving(true);
    setError('');
    try {
      await cardsApi.topup(
        topupCard.id,
        topupAmount ? { amount: Number(topupAmount) } : undefined
      );
      setTopupCard(null);
      setTopupAmount('');
      await loadCards();
    } catch (err) {
      setError(err.message || 'Top up failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-background">Cards &amp; Wallet</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Manage your virtual payment cards and top up funds for instant checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add_card
          </span>
          <span className="font-label text-label-lg">Add New Card</span>
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-status-cancelled-bg text-status-cancelled-text px-4 py-3 font-body text-body-md">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {loading ? (
          <div className="bg-surface border border-outline-variant rounded-xl h-52 animate-pulse" />
        ) : (
          cards.map((card, index) => {
            const isTerracotta = index % 2 === 1;
            return (
              <article
                key={card.id}
                className={`${
                  isTerracotta
                    ? 'bg-card-terracotta text-on-card-terracotta'
                    : 'bg-card-dark text-on-card-dark'
                } rounded-xl p-6 flex flex-col justify-between gap-8 h-full`}
              >
                <header className="flex items-center justify-between">
                  <span
                    className={`font-label text-label-md ${
                      isTerracotta ? 'text-terracotta-soft' : 'text-surface-container'
                    }`}
                  >
                    Tava Virtual Card #{card.id}
                  </span>
                  <span
                    className={`material-symbols-outlined text-[24px] ${
                      isTerracotta ? 'text-terracotta-soft' : 'text-terracotta'
                    }`}
                    aria-hidden="true"
                  >
                    contactless
                  </span>
                </header>

                <div className="flex flex-col gap-1">
                  <span
                    className={`font-body text-body-sm ${
                      isTerracotta ? 'text-terracotta-soft' : 'text-surface-container'
                    }`}
                  >
                    Available Balance
                  </span>
                  <span className="font-headline text-headline-lg tabular-nums">
                    {formatPrice(card.balance)}
                  </span>
                </div>

                <footer
                  className={`pt-4 border-t ${
                    isTerracotta ? 'border-primary-hover' : 'border-secondary'
                  } flex items-center justify-between gap-3`}
                >
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      isTerracotta ? 'text-terracotta-soft' : 'text-surface-container'
                    }`}
                  >
                    {card.masked_number || card.number}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTopupCard(card)}
                    className="px-3 py-1.5 rounded bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                  >
                    Top Up Balance
                  </button>
                </footer>
              </article>
            );
          })
        )}

        {/* Add Card Trigger Tile */}
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="bg-surface border border-dashed border-outline rounded-xl p-6 flex flex-col items-center justify-center text-center gap-3 hover:border-terracotta transition-colors duration-state-change cursor-pointer h-full min-h-[210px]"
        >
          <div className="w-11 h-11 rounded-full bg-terracotta-soft text-on-terracotta-soft flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              add
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-title text-title-md text-on-surface">Add New Card</span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Link a virtual card with an initial balance
            </span>
          </div>
        </button>
      </div>

      {/* Add New Card Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 bg-on-background/40 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-surface border border-outline-variant rounded-xl max-w-md w-full p-6 flex flex-col gap-5 shadow-lg"
          >
            <header className="flex items-center justify-between border-b border-outline-variant pb-4">
              <h2 className="font-headline text-headline-sm text-on-surface">Add New Card</h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <form onSubmit={handleAddCard} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Card Number</span>
                <input
                  type="text"
                  required
                  maxLength={20}
                  inputMode="numeric"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="8600123456789012"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-mono text-mono-md text-on-surface placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Initial Balance</span>
                <input
                  type="number"
                  required
                  min="0"
                  step="1"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                  placeholder="100000"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </label>

              <footer className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Card'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Top Up Modal */}
      {topupCard && (
        <div className="fixed inset-0 z-50 bg-on-background/40 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-surface border border-outline-variant rounded-xl max-w-md w-full p-6 flex flex-col gap-5 shadow-lg"
          >
            <header className="flex items-center justify-between border-b border-outline-variant pb-4">
              <h2 className="font-headline text-headline-sm text-on-surface">Top Up Card</h2>
              <button
                type="button"
                onClick={() => setTopupCard(null)}
                aria-label="Close modal"
                className="w-9 h-9 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <form onSubmit={handleTopup} className="flex flex-col gap-4">
              <div className="rounded-lg bg-surface-container-low px-4 py-3 flex items-center justify-between">
                <span className="font-mono text-mono-md text-on-surface">
                  {topupCard.masked_number || topupCard.number}
                </span>
                <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                  {formatPrice(topupCard.balance)}
                </span>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Amount</span>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={topupAmount}
                  onChange={(e) => setTopupAmount(e.target.value)}
                  placeholder="50000"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums placeholder:text-muted focus:border-terracotta focus:ring-1 focus:ring-terracotta focus:outline-none"
                />
              </label>

              <footer className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTopupCard(null)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-container-low font-label text-label-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover disabled:opacity-60 font-label text-label-lg cursor-pointer"
                >
                  {saving ? 'Processing...' : 'Top Up'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
