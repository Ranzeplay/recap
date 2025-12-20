import dayjs from "dayjs";

export class TimelineMeta {
  public constructor(
    public title: string,
    public slug: string,
    public events: Array<TimelineEvent>,
  ) {}

  public get categories(): Array<string> {
    return Array.from(new Set(this.events.map((event) => event.category)));
  }

  public eventsByCategory(category: string): Array<TimelineEvent> {
    return this.events.filter((event) => event.category === category);
  }

  public get year(): number {
    if (this.events.length === 0) {
      return new Date().getFullYear();
    }

    return this.events.filter((event) => event.year)[0].year;
  }
}

export class TimelineEvent {
  public constructor(
    public slug: string,
    public fragment: string,
    public category: string,
    public title: string,
    public year: number,
    public beginMonth: number,
    public beginDay: number,
    public endMonth?: number,
    public endDay?: number,
  ) {}

  public get beginDate(): dayjs.Dayjs {
    return dayjs(`${this.year}-${this.beginMonth}-${this.beginDay}`);
  }

  public get endDate(): dayjs.Dayjs | undefined {
    if (this.endMonth && this.endDay) {
      return dayjs(`${this.year}-${this.endMonth}-${this.endDay}`);
    }

    return undefined;
  }

  public get firstDayOfYear(): dayjs.Dayjs {
    return dayjs(`${this.year}-01-01`);
  }

  public get beginDatePercentage(): number {
    return this.beginDate.diff(this.firstDayOfYear, "day") / this.yearDays;
  }

  public get isLeapYear(): boolean {
    return (
      this.year % 4 === 0 && (this.year % 100 !== 0 || this.year % 400 === 0)
    );
  }

  public get yearDays(): number {
    return this.isLeapYear ? 366 : 365;
  }

  public get endDatePercentage(): number | undefined {
    if (this.endDate) {
      return this.endDate.diff(this.firstDayOfYear, "day") / this.yearDays;
    }

    return undefined;
  }

  public get spanPercentage(): number | undefined {
    if (this.endDatePercentage) {
      return this.endDatePercentage - this.beginDatePercentage;
    }

    return 1 / this.yearDays;
  }
}
