
#ifndef COMPONENTS_H
#define COMPONENTS_H

#include <vector>

class Components {

private:

    std::vector<int> component;

    int componentCount;

public:

    // 1. Khoi tao cac thanh phan lien thong

    explicit Components(int n)
        : component(n),
          componentCount(n) {

        for (int i = 0; i < n; i++) {

            component[i] = i;
        }
    }


    // 2. Lay ma thanh phan cua dinh x

    int find(int x) const {

        return component[x];
    }


    // 3. Hop nhat hai thanh phan lien thong

    bool unite(int u, int v) {

        int componentU = component[u];

        int componentV = component[v];

        // Hai dinh da lien thong
        // Neu them canh se tao chu trinh

        if (componentU == componentV) {

            return false;
        }

        // Hop nhat thanh phan V vao U

        for (int i = 0; i < component.size(); i++) {

            if (component[i] == componentV) {

                component[i] = componentU;
            }
        }

        componentCount--;

        return true;
    }


    // 4. Lay so thanh phan lien thong

    int getComponentCount() const {

        return componentCount;
    }


    // 5. Lay danh sach cac thanh phan lien thong

    std::vector<std::vector<int>> getComponents() const {

        int n = component.size();

        std::vector<std::vector<int>> groups(n);

        for (int i = 0; i < n; i++) {

            groups[component[i]].push_back(i);
        }

        std::vector<std::vector<int>> result;

        for (const auto& group : groups) {

            if (!group.empty()) {

                result.push_back(group);
            }
        }

        return result;
    }
};

#endif