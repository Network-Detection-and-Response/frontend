/** Shared copy for advisory-only response actions (no fake success). */

export const ISOLATION_UNAVAILABLE_REASON =
  'Изоляция недоступна: механизм блокировки ещё не подключён. Sensor не управляет Windows Firewall / ACL, Backend не отправляет команды на Sensor или сетевое оборудование. Статус узла в PostgreSQL не меняется.'

export const ISOLATION_ARCHITECTURE_NOTES = [
  'Канал команд Backend → Sensor (или outbound poll) с аутентификацией',
  'Сервис применения правил (Windows Firewall / WFP / ACL на оборудовании) с подтверждением результата',
  'Журнал действий оператора, TTL правил и возможность отмены изоляции',
  'Недостаточно менять флаг узла в БД — нужна проверка фактического применения',
]

export const PCAP_UNAVAILABLE_REASON =
  'Снятие PCAP недоступно: Sensor агрегирует только Flow-метаданные и не сохраняет сырые пакеты в PCAP/PCAPNG. Из Flow полноценный дамп восстановить нельзя.'

export const PCAP_ARCHITECTURE_NOTES = [
  'CaptureFileWriter (SharpPcap) с лимитом длительности/размера и ротацией',
  'Контролируемое хранилище файлов + метаданные в Backend (не бинарник в JSON)',
  'Команда старт/стоп захвата и выдача файла только уполномоченному пользователю',
  'Учёт конфиденциальности: PCAP может содержать полезную нагрузку незашифрованного трафика',
]
