import { Cloud, CloudFog, CloudLightning, CloudRain, RefreshCw, Snowflake, Sun } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { WEATHER_CITIES } from '../weather.js';

function WeatherIcon({ kind }) {
  const props = { 'aria-hidden': true, className: 'size-5 shrink-0 text-primary' };
  switch (kind) {
    case 'storm':
      return <CloudLightning {...props} />;
    case 'snow':
    case 'cold':
      return <Snowflake {...props} />;
    case 'rain':
      return <CloudRain {...props} />;
    case 'fog':
      return <CloudFog {...props} />;
    case 'cloudy':
      return <Cloud {...props} />;
    default:
      return <Sun {...props} />;
  }
}

function formatTemp(temp) {
  return temp > 0 ? `+${temp}°C` : `${temp}°C`;
}

// Карточка «Погодная амнистия» в боковой колонке (DESIGN.md: bg-background, rounded-card, p-6).
// Показывает реальную погоду из Open-Meteo и позволяет применить модификатор +50% к лимитам.
export default function WeatherAmnestyCard({
  cityId,
  onCityChange,
  weather,
  status,
  amnestyEnabled,
  onToggleAmnesty,
  onRefresh,
}) {
  const eligible = Boolean(weather?.amnesty?.eligible);
  const active = eligible && amnestyEnabled;

  return (
    <Card className="gap-3 bg-background p-6" aria-label="Погодная амнистия">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Погодная амнистия</h2>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onRefresh}
          disabled={status === 'loading'}
          aria-label="Обновить прогноз погоды"
          title="Обновить погоду"
        >
          <RefreshCw aria-hidden="true" className={status === 'loading' ? 'size-4 animate-spin' : 'size-4'} />
        </Button>
      </div>

      <div className="flex items-center justify-between gap-2">
        <label htmlFor="weather-city" className="text-sm text-muted-foreground">
          Город
        </label>
        <select
          id="weather-city"
          value={cityId}
          onChange={(event) => onCityChange(event.target.value)}
          className="rounded-button border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-primary"
        >
          {WEATHER_CITIES.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
      </div>

      {status === 'loading' && !weather && (
        <p className="text-sm text-muted-foreground">Запрашиваем метеосводку Open-Meteo…</p>
      )}

      {status === 'error' && !weather && (
        <div className="rounded-tile bg-card p-3 text-sm text-muted-foreground">
          <p>Не удалось получить погоду. Действуют стандартные лимиты.</p>
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={onRefresh}>
            Повторить запрос
          </Button>
        </div>
      )}

      {weather && (
        <div className="flex flex-col gap-3 rounded-tile bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <WeatherIcon kind={weather.amnesty.kind} />
              <span className="text-base font-semibold tabular-nums">
                {formatTemp(weather.temperature)} · {weather.amnesty.label}
              </span>
            </div>
            {eligible && (
              <Badge variant={active ? 'warning' : 'ok'}>
                {active ? '+50% активно' : '+50% доступно'}
              </Badge>
            )}
          </div>

          <p className="text-sm text-muted-foreground">{weather.amnesty.reason}</p>

          {eligible && (
            <Button
              type="button"
              size="sm"
              variant={active ? 'default' : 'accent'}
              aria-pressed={active}
              onClick={onToggleAmnesty}
              className="w-full"
            >
              {active ? 'Отключить погодную амнистию' : 'Применить амнистию (+50% к лимитам)'}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
