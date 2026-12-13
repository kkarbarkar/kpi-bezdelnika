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
// Показывает реальную погоду из Open-Meteo и позволяет временно увеличить дневные лимиты на 50%.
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
    <Card className="gap-4 bg-background p-6" aria-label="Погодная амнистия">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Погодная амнистия</h2>
        {eligible && <Badge variant={active ? 'warning' : 'ok'}>+50% к лимиту</Badge>}
      </div>

      <div className="flex items-center justify-between gap-3">
        <label htmlFor="weather-city" className="text-sm text-muted-foreground">
          Город
        </label>
        <div className="relative">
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
      </div>

      {status === 'loading' && !weather && (
        <p className="text-sm text-muted-foreground">Запрашиваем метеосводку Open-Meteo…</p>
      )}

      {status === 'error' && !weather && (
        <div className="rounded-tile bg-card p-4 text-sm text-muted-foreground">
          <p>Не удалось получить погоду. Действуют стандартные лимиты.</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 w-full text-sm"
            onClick={onRefresh}
          >
            Повторить запрос
          </Button>
        </div>
      )}

      {weather && (
        <div className="flex flex-col gap-3 rounded-tile bg-card p-4">
          <div className="flex items-center gap-2">
            <WeatherIcon kind={weather.amnesty.kind} />
            <span className="text-[15px] font-semibold tabular-nums">
              {formatTemp(weather.temperature)} · {weather.amnesty.label}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground">{weather.amnesty.reason}</p>

          {eligible && (
            <Button
              type="button"
              size="sm"
              variant={active ? 'outline' : 'default'}
              aria-pressed={active}
              onClick={onToggleAmnesty}
              className="mt-1 w-full text-sm"
            >
              {active ? 'Отключить амнистию' : 'Применить амнистию'}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
