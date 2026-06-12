import { DistributionsService } from './distributions.service';
export declare class DistributionsCron {
    private readonly dists;
    private readonly logger;
    constructor(dists: DistributionsService);
    refreshExpired(): Promise<void>;
}
