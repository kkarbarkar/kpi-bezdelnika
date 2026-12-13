import {
  ChevronDown,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  Snowflake,
  Sun,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

// Компактная горизонтальная полоса «Погодная амнистия» над сеткой KPI (DESIGN.md: bg-background, rounded-card).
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
    <section
      aria-labelledby="weather-amnesty-title"
      className="mb-8 flex flex-col gap-4 rounded-card bg-background px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card"
          aria-hidden="true"
        >
          <WeatherIcon kind={weather?.amnesty?.kind ?? 'clear'} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 id="weather-amnesty-title" className="text-base font-semibold">
              Погодная амнистия
            </h2>
            {weather && (
              <span className="text-sm font-semibold text-foreground/80 tabular-nums">
                {formatTemp(weather.temperature)} · {weather.amnesty.label}
              </span>
            )}
            {eligible && <Badge variant={active ? 'warning' : 'ok'}>+50% к лимиту</Badge>}
          </div>

          {status === 'loading' && !weather && (
            <p className="mt-0.5 text-sm text-muted-foreground">Запрашиваем метеосводку…</p>
          )}
          {status === 'error' && !weather && (
            <p className="mt-0.5 text-sm text-muted-foreground">
              Не удалось получить погоду. Действуют стандартные лимиты.
            </p>
          )}
          {weather && (
            <p className="mt-0.5 text-sm text-muted-foreground">{weather.amnesty.reason}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
        <div className="relative">
          <label htmlFor="weather-city" className="sr-only">
            Город для погодной амнистии
          </label>
          <select
            id="weather-city"
            value={cityId}
            onChange={(event) => onCityChange(event.target.value)}
            className="h-9 cursor-pointer appearance-none rounded-full border border-border bg-card pr-9 pl-4 text-sm font-semibold text-foreground outline-none transition-[border-color,box-shadow] duration-150 hover:border-foreground/20 focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {WEATHER_CITIES.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
        </div>

        {status === 'error' && !weather && (
          <Button type="button" variant="outline" size="sm" className="text-sm" onClick={onRefresh}>
            Повторить запрос
          </Button>
        )}

        {eligible && (
          <Button
            type="button"
            size="sm"
            variant={active ? 'outline' : 'default'}
            aria-pressed={active}
            onClick={onToggleAmnesty}
            className="text-sm"
          >
            {active ? 'Отключить амнистию' : 'Применить амнистию'}
          </Button>
        )}
      </div>
    </section>
  );
}
